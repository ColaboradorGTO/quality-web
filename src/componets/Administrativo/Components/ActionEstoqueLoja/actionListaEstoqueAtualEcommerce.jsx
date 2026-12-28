import React, { Fragment, useRef, useState } from "react"
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { formatMoeda } from "../../../../utils/formatMoeda";
import HeaderTable from "../../../Tables/headerTable";
import { useReactToPrint } from "react-to-print";
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import 'jspdf-autotable';
import { formatarPorcentagem } from "../../../../utils/formatarPorcentagem";
import { ColumnGroup } from "primereact/columngroup";
import { Row } from "primereact/row";

// Junta as partes preenchidas de um rótulo (evita "undefined - " / "null - ")
const juntar = (partes, separador = ' - ') =>
  partes
    .filter(parte => parte !== null && parte !== undefined && String(parte).trim() !== '')
    .join(separador);

// 'YYYY-MM-DD' -> 'DD/MM/YYYY'
const formatarData = (data) => (data ? String(data).split('-').reverse().join('/') : '');

const estiloCelula = { fontSize: '13px' };
const estiloFooter = { color: '#212529', backgroundColor: "#e9e9e9", border: '1px solid #ccc', fontSize: '0.8rem' };

// Célula simples
const celula = (campo) => (row) => <th style={estiloCelula}>{row[campo]}</th>;

// Célula para textos longos
const celulaLarga = (campo, largura = 300, negrito = false) => (row) => (
  <p style={{ ...estiloCelula, width: `${largura}px`, fontWeight: negrito ? 600 : 400 }}>{row[campo]}</p>
);

export const ActionListaEstoqueAtualEcommerce = ({ dadosEstoqueAtualEcommerce = [] }) => {
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [rowSelection, setRowSelection] = useState(null);
  const dataTableRef = useRef();

  const onPageChange = (event) => {
    setFirst(event.first);
    setRows(event.rows);
  }

  const onGlobalFilterChange = (e) => {
    setGlobalFilterValue(e.target.value);
  };

  const handlePrint = useReactToPrint({
    content: () => dataTableRef.current,
    documentTitle: 'Estoque Atual E-commerce',
  });

  const dados = dadosEstoqueAtualEcommerce.map((item, index) => {
    const contador = index + 1;

    const totalCusto = (parseFloat(item.QTDFINAL) * parseFloat(item.PRECOCUSTO))
    const totalVenda = (parseFloat(item.QTDFINAL) * parseFloat(item.PRECOVENDA))
    const markup = parseFloat(((parseFloat(item.PRECOVENDA) * 100) / parseFloat(item.PRECOCUSTO)) - 100)

    return {
      contador,
      IDEMPRESA: item.IDEMPRESA,
      NOFANTASIA: item.NOFANTASIA,
      IDPRODUTO: item.IDPRODUTO,
      SKUVTEX: item.SKUVTEX,
      NUCODBARRAS: item.NUCODBARRAS,
      DSPRODUTO: item.DSPRODUTO,
      FORNECEDOR: juntar([item.IDRAZAO_SOCIAL_FORNECEDOR, item.RAZAO_SOCIAL_FORNECEDOR]),
      QTDFINAL: item.QTDFINAL,
      PRECOCUSTO: formatMoeda(item.PRECOCUSTO),
      PRECOVENDA: formatMoeda(item.PRECOVENDA),
      totalCusto,
      totalVenda,
      markup: formatarPorcentagem(markup),

      // Movimentação
      DATAMOVIMENTO: formatarData(item.DATAMOVIMENTO),
      QTDINICIO: item.QTDINICIO,
      QTDENTRADA: item.QTDENTRADA,
      QTDENTRADAVOUCHER: item.QTDENTRADAVOUCHER,
      QTDSAIDA: item.QTDSAIDA,
      QTDSAIDATRANSFERENCIA: item.QTDSAIDATRANSFERENCIA,
      QTDRETORNOAJUSTEPEDIDO: item.QTDRETORNOAJUSTEPEDIDO,
      QTDAJUSTEBALANCO: item.QTDAJUSTEBALANCO,
      QTDENTRADAECOMMERCE: item.QTDENTRADAECOMMERCE,
      QTDSAIDAECOMMERCE: item.QTDSAIDAECOMMERCE,

      // Dados cadastrais (mesmos rótulos da modal Cadastrar Produto Avulso)
      MARCA: item.DSGRUPOEMPRESARIAL,
      DSNOME: item.DSNOME,
      NUREFERENCIA: item.NUREFERENCIA,
      FORNECEDOR_CADASTRO: juntar([item.NOFANTASIA_FORNECEDOR, item.NUCNPJ_FORNECEDOR, item.NORAZAOSOCIAL_FORNECEDOR], ' // '),
      FABRICANTE: juntar([item.IDFABRICANTE, item.DSFABRICANTE]),
      UNIDADE: item.DSSIGLAUNIDADE,
      COR: item.DSCOR,
      GRUPOCOR: item.DSGRUPOCOR,
      MATERIAL: item.DSTIPOTECIDO,
      CATEGORIAGRADE: juntar([item.TIPOPEDIDO, item.DSCATEGORIAPEDIDO]),
      TAMANHO: item.DSTAMANHO,
      GRUPO: item.DSGRUPOESTRUTURA,
      SUBGRUPO: item.DSSUBGRUPOESTRUTURA,
      ESTILO: juntar([item.IDESTILO, item.DSESTILO]),
      CATEGORIA: juntar([item.IDCATEGORIAS, item.DSCATEGORIAS, item.TPCATEGORIAS]),
      LOCALEXPOSICAO: item.DSLOCALEXPOSICAO,
      ECOMMERCE: item.DSECOMMERCE,
      REDESOCIAL: item.DSREDESOCIAL,
      NCM: item.NUNCM,
      TIPOPRODUTO: juntar([item.CODTIPOPRODUTO, item.DSTIPOPRODUTO]),
      ORIGEM: juntar([item.CODTIPOFISCALPRODUTO, item.DSTIPOFISCALPRODUTO]),
    }
  });

  const filtrarDados = (dados, filtro) => {
    if (!filtro) return dados;

    return dados.filter(item => {
      return Object.values(item).some(value => {
        if (value === null || value === undefined) return false;
        return value.toString().toLowerCase().includes(filtro.toLowerCase());
      });
    });
  };

  const calcularTotalPagina = (field) => {
    return dados.reduce((total, item) => total + parseFloat(item[field] || 0), 0);
  };

  const calcularTotal = (field) => {
    const dadosFiltrados = filtrarDados(dados, globalFilterValue);
    const dataPaginada = dadosFiltrados.slice(first, first + rows);
    return dataPaginada.reduce((total, item) => total + parseFloat(item[field] || 0), 0);
  }

  const calcularEstoque = () => {
    const totalDinheiro = calcularTotal('QTDFINAL');
    const totalVendas = calcularTotalPagina('QTDFINAL');
    return `${totalDinheiro}   (${totalVendas} total)`;
  };
  const calcularTotalCusto = () => {
    const totalDinheiro = calcularTotal('totalCusto');
    const totalVendas = calcularTotalPagina('totalCusto');
    return `${formatMoeda(totalDinheiro)}   (${formatMoeda(totalVendas)} total)`;
  };
  const calcularTotalVenda = () => {
    const totalDinheiro = calcularTotal('totalVenda');
    const totalVendas = calcularTotalPagina('totalVenda');
    return `${formatMoeda(totalDinheiro)}   (${formatMoeda(totalVendas)} total)`;
  };

  // Fonte única das colunas: tabela, PDF e Excel usam esta lista.
  // largura = largura da coluna no Excel (px); exportar = valor exportado quando difere do campo.
  const colunasEstoqueAtual = [
    { field: 'contador', header: 'Nº', body: celula('contador'), largura: 50 },
    { field: 'IDEMPRESA', header: 'ID Loja', body: celula('IDEMPRESA'), largura: 50 },
    { field: 'NOFANTASIA', header: 'Loja', body: celulaLarga('NOFANTASIA', 200, true), largura: 150 },
    { field: 'IDPRODUTO', header: 'ID Produto', body: celula('IDPRODUTO'), largura: 100 },
    { field: 'SKUVTEX', header: 'SKU Vtex', body: celula('SKUVTEX'), largura: 100 },
    { field: 'NUCODBARRAS', header: 'Código Barras', body: celula('NUCODBARRAS'), largura: 100 },
    { field: 'DSPRODUTO', header: 'Produto', body: celulaLarga('DSPRODUTO', 300, true), largura: 200 },
    { field: 'FORNECEDOR', header: 'Fornecedor', body: celulaLarga('FORNECEDOR', 300, true), largura: 200 },
    { field: 'QTDFINAL', header: 'Estoque', body: celula('QTDFINAL'), largura: 60, footer: calcularEstoque() },
    { field: 'PRECOCUSTO', header: 'Custo', body: celula('PRECOCUSTO'), largura: 100 },
    { field: 'PRECOVENDA', header: 'Venda', body: celula('PRECOVENDA'), largura: 100 },
    {
      field: 'totalCusto', header: 'Total Custo', largura: 100, footer: calcularTotalCusto(),
      body: row => <th style={estiloCelula}>{formatMoeda(row.totalCusto)}</th>,
      exportar: item => formatMoeda(item.totalCusto)
    },
    {
      field: 'totalVenda', header: 'Total Venda', largura: 100, footer: calcularTotalVenda(),
      body: row => <th style={estiloCelula}>{formatMoeda(row.totalVenda)}</th>,
      exportar: item => formatMoeda(item.totalVenda)
    },
    { field: 'markup', header: 'Markup %', body: celula('markup'), largura: 60 },

    // Movimentação
    { field: 'DATAMOVIMENTO', header: 'Dt. Movimento', body: celula('DATAMOVIMENTO'), largura: 90 },
    { field: 'QTDINICIO', header: 'Qtd Início', body: celula('QTDINICIO'), largura: 70 },
    { field: 'QTDENTRADA', header: 'Entrada', body: celula('QTDENTRADA'), largura: 70 },
    { field: 'QTDENTRADAVOUCHER', header: 'Entrada Voucher', body: celula('QTDENTRADAVOUCHER'), largura: 90 },
    { field: 'QTDSAIDA', header: 'Saída', body: celula('QTDSAIDA'), largura: 70 },
    { field: 'QTDSAIDATRANSFERENCIA', header: 'Saída Transferência', body: celula('QTDSAIDATRANSFERENCIA'), largura: 110 },
    { field: 'QTDRETORNOAJUSTEPEDIDO', header: 'Retorno Ajuste Pedido', body: celula('QTDRETORNOAJUSTEPEDIDO'), largura: 120 },
    { field: 'QTDAJUSTEBALANCO', header: 'Ajuste Balanço', body: celula('QTDAJUSTEBALANCO'), largura: 90 },
    { field: 'QTDENTRADAECOMMERCE', header: 'Entrada E-commerce', body: celula('QTDENTRADAECOMMERCE'), largura: 110 },
    { field: 'QTDSAIDAECOMMERCE', header: 'Saída E-commerce', body: celula('QTDSAIDAECOMMERCE'), largura: 110 },

    // Dados cadastrais
    { field: 'MARCA', header: 'Marca do Grupo', body: celulaLarga('MARCA', 150), largura: 120 },
    { field: 'DSNOME', header: 'Descrição Cadastro', body: celulaLarga('DSNOME', 300), largura: 200 },
    { field: 'NUREFERENCIA', header: 'Referência', body: celula('NUREFERENCIA'), largura: 100 },
    { field: 'FORNECEDOR_CADASTRO', header: 'Fornecedor (Cadastro)', body: celulaLarga('FORNECEDOR_CADASTRO', 350), largura: 250 },
    { field: 'FABRICANTE', header: 'Fabricante', body: celulaLarga('FABRICANTE', 200), largura: 150 },
    { field: 'UNIDADE', header: 'Unidade', body: celula('UNIDADE'), largura: 60 },
    { field: 'COR', header: 'Cor', body: celulaLarga('COR', 150), largura: 100 },
    { field: 'GRUPOCOR', header: 'Grupo Cor', body: celulaLarga('GRUPOCOR', 150), largura: 100 },
    { field: 'MATERIAL', header: 'Tipo de Material', body: celulaLarga('MATERIAL', 150), largura: 120 },
    { field: 'CATEGORIAGRADE', header: 'Categoria Grade', body: celulaLarga('CATEGORIAGRADE', 200), largura: 150 },
    { field: 'TAMANHO', header: 'Tamanho', body: celula('TAMANHO'), largura: 60 },
    { field: 'GRUPO', header: 'Grupo', body: celulaLarga('GRUPO', 150), largura: 100 },
    { field: 'SUBGRUPO', header: 'SubGrupo', body: celulaLarga('SUBGRUPO', 200), largura: 150 },
    { field: 'ESTILO', header: 'Estilo', body: celulaLarga('ESTILO', 150), largura: 100 },
    { field: 'CATEGORIA', header: 'Categoria', body: celulaLarga('CATEGORIA', 250), largura: 180 },
    { field: 'LOCALEXPOSICAO', header: 'Local Exposição', body: celulaLarga('LOCALEXPOSICAO', 150), largura: 120 },
    { field: 'ECOMMERCE', header: 'E-commerce', body: celula('ECOMMERCE'), largura: 70 },
    { field: 'REDESOCIAL', header: 'Rede Social', body: celula('REDESOCIAL'), largura: 70 },
    { field: 'NCM', header: 'NCM', body: celula('NCM'), largura: 90 },
    { field: 'TIPOPRODUTO', header: 'Tipo Produto', body: celulaLarga('TIPOPRODUTO', 200), largura: 150 },
    { field: 'ORIGEM', header: 'Origem (Tipo Fiscal)', body: celulaLarga('ORIGEM', 300), largura: 200 },
  ]

  const valorExportacao = (item, coluna) =>
    coluna.exportar ? coluna.exportar(item) : (item[coluna.field] ?? '');

  const exportToPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.autoTable({
      head: [colunasEstoqueAtual.map(coluna => coluna.header)],
      body: dados.map(item => colunasEstoqueAtual.map(coluna => valorExportacao(item, coluna))),
      styles: { fontSize: 7 },
      horizontalPageBreak: true,
      horizontalPageBreakBehaviour: 'immediately'
    });
    doc.save('estoque_atual_ecommerce.pdf');
  };

  const exportToExcel = () => {
    const header = colunasEstoqueAtual.map(coluna => coluna.header);
    const linhas = dados.map(item => colunasEstoqueAtual.map(coluna => valorExportacao(item, coluna)));
    const worksheet = XLSX.utils.aoa_to_sheet([header, ...linhas]);
    worksheet['!cols'] = colunasEstoqueAtual.map(coluna => ({ wpx: coluna.largura }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Estoque Atual E-commerce');
    XLSX.writeFile(workbook, 'estoque_atual_ecommerce.xlsx');
  };

  // Rodapé: "Total" ocupa as 8 primeiras colunas; as demais seguem a definição de cada coluna.
  const QTD_COLUNAS_TITULO_TOTAL = 8;
  const footerGroup = (
    <ColumnGroup>
      <Row>
        <Column footer="Total " colSpan={QTD_COLUNAS_TITULO_TOTAL} footerStyle={{ ...estiloFooter, textAlign: 'center' }} />
        {colunasEstoqueAtual.slice(QTD_COLUNAS_TITULO_TOTAL).map(coluna => (
          <Column key={`footer-${coluna.field}`} footer={coluna.footer || ''} footerStyle={estiloFooter} />
        ))}
      </Row>
    </ColumnGroup>
  )

  return (
    <Fragment>
      <div className="panel">
        <div className="panel-hdr">
          <h2>Estoque Atual E-commerce</h2>
        </div>
        <div style={{ marginTop: "1rem", marginBottom: "1rem" }}>
          <HeaderTable
            globalFilterValue={globalFilterValue}
            onGlobalFilterChange={onGlobalFilterChange}
            handlePrint={handlePrint}
            exportToExcel={exportToExcel}
            exportToPDF={exportToPDF}
          />
        </div>
        <div className="card" ref={dataTableRef}>
          <DataTable
            title="Estoque Atual E-commerce"
            value={dados}
            globalFilter={globalFilterValue}
            size="small"
            selectionMode="single"
            selection={rowSelection}
            onSelectionChange={(e) => setRowSelection(e.value)}
            footerColumnGroup={footerGroup}
            sortOrder={-1}
            paginator={true}
            rowsPerPageOptions={[5, 10, 20, 50, 100, dados.length]}
            first={first}
            rows={rows}
            onPage={onPageChange}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} Registros"
            filterDisplay="menu"
            showGridlines
            stripedRows
            emptyMessage={<div className="dataTables_empty">Nenhum resultado encontrado </div>}
          >
            {colunasEstoqueAtual.map(coluna => (
              <Column
                key={coluna.field}
                field={coluna.field}
                header={coluna.header}
                body={coluna.body}
                sortable
                headerStyle={{ color: 'white', backgroundColor: "#7a59ad", border: '1px solid #e9e9e9', fontSize: '0.8rem' }}
                bodyStyle={{ fontSize: '0.8rem' }}
              />
            ))}
          </DataTable>
        </div>
      </div>
    </Fragment>
  )
}
