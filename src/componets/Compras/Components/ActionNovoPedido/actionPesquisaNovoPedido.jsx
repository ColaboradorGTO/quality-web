import { Fragment } from "react"
import { ButtonType } from "../../../Buttons/ButtonType";
import { useQuery } from "react-query";
import { MdMenu, MdOutlineCheck, MdOutlinePayment, MdOutlinePictureAsPdf, MdOutlineVisibility } from "react-icons/md";
import { ResultadoResumo } from "../../../ResultadoResumo/ResultadoResumo";
import { ActionListaNovoPedidos } from "./actionListaNovoPedidos";
import { formatMoeda } from "../../../../utils/formatMoeda";
import { get } from "../../../../api/funcRequest";
// import { ActionListaProdutosParaCadastro } from "./actionListaProdutosParaCadastro";
import { toFloat } from "../../../../utils/toFloat";
// import { ActionPDFPedido } from "./ActionPDF/actionPDFPedido";
import { ActionMainNovoPedido } from "../../../Actions/ActionMainNovoPedido";
import { InputSelectActionPedido } from "../../../Inputs/InputSelectActionPedido";
import { InputFieldPedido } from "../../../Buttons/InputActionPedido";
import { ModalItemPedido } from "../ItemPedido/ModalItemPedido";
import { MODO_ITEM } from "../ItemPedido/itemPedidoUtils";
import { InputFieldCheckBox } from "../../../Inputs/InputChekBox";
import { usePedidoCompras } from "../../hooks/usePedidoCompras";
import { optionsTipoFrete, optionsTipoPedido, optionsEnviar, optionsFiscal } from "../../../../../parceiro.json"
import { Alert } from "../../../Inputs/alert";
import { AiOutlineSave } from "react-icons/ai";

export const ActionPesquisaNovoPedido = ({
  usuarioLogado,
  ID
}) => {
  // Novo Pedido começa em branco: o pedido de origem (Editar/Visualizar) não é carregado aqui.
  
  const { data: optionsModulos = [], error: errorModulos, isLoading: isLoadingModulos, refetch: refetchModulos } = useQuery(
    'menus-usuario-excecao',
    async () => {
      const response = await get(`/menus-usuario-excecao?idUsuario=${usuarioLogado?.id}&idMenuFilho=${ID}`);

      return response.data;
    },
    { enabled: Boolean(usuarioLogado?.id), staleTime: 60 * 60 * 1000, }
  );
  
  const {
    setTabelaVisivel,
    setTabelaCadastroProduto,
    marcaSelecionada, setMarcaSelecionada,
    fornecedorSelecionado, setFornecedorSelecionado,
    compradorSelecionado, setCompradorSelecionado,
    fiscalSelecionado, setFiscalSelecionado,
    enviarSelecionado, setEnviarSelecionado,
    condicoesPagamentosSelecionado, setCondicoesPagamentosSelecionado,
    obsFornecedor, setObsFornecedor,
    obsInterna, setObsInterna,
    tipoPedidoSelecionado, setTipoPedidoSelecionado,
    vendedor, setVendedor,
    emailVendedor, setEmailVendedor,
    desconto1, setDesconto1,
    desconto2, setDesconto2,
    desconto3, setDesconto3,
    totalLiq, setTotalLiq,
    comissao, setComissao,
    transportadoraSelecionada, setTransportadoraSelecionada,
    freteSelecionado, setFreteSelecionado,
    setModalPedidoNota,
    setModalPedidoNotaSemPreco,
    setArquivoGerado,
    setCurrentPage,
    dataPedido, setDataPedido,
    dataPrevisaoEntrega, setDataPrevisaoEntrega,
    idResumoPedido, setIdResumoPedido,
    checked, setChecked,
    setDisabledChecked,
    checkboxIntermediario, setCheckboxIntermediario,
    modalIncluirProdutoPedido, setModalIncluirProdutoPedido,
    setIdPedidoPrimario,
    verificaDadosDoFornecedorSelecionado,
    pendenciasFornecedor,
    dadosFornecedores,
    dadosComprador,
    dadosMarcas,
    dadosPagamentos,
    dadosTransportador,
    dadosPedido,
    dadosDetalhe,
    setDadosDetalhe,
    dadosUltimosPedidos,
    handleIncluir,
    handleSalvarPedido,
    handleFecharPedido,
    handleClonarCabecalhoPedido,
    tituloSubheader, setTituloSubheader,
    setCamposHabilitados,
    botoesVisiveis, setBotoesVisiveis
  } = usePedidoCompras({ usuarioLogado, optionsModulos, novoPedido: true });
  // botões, travas, título e checkbox vêm do hook (legado: retornoVisualizarPedido)


  const calcularTotal = (field) => {
    return dadosDetalhe.reduce((total, item) => total + toFloat(item[field]), 0);
  };

  const calcularTotalDetalhe = () => {
    const total = calcularTotal('VRTOTALDETALHEPEDIDO');
    return formatMoeda(total);
  }
  
  const calcularTotalQuantidade = () => {
    const total = calcularTotal('QTDTOTAL');
    return total;
  }

  const handleNovoPedido = () => {
    setTabelaVisivel(false);
    setTabelaCadastroProduto(false);
    setModalPedidoNota(false);
    setModalPedidoNotaSemPreco(false);
    setModalIncluirProdutoPedido(false);
    setArquivoGerado(false);

    setMarcaSelecionada(null);
    setFornecedorSelecionado(null);
    setCompradorSelecionado('');
    setFiscalSelecionado('');
    setEnviarSelecionado('');
    setCondicoesPagamentosSelecionado('');
    setTransportadoraSelecionada('');
    setFreteSelecionado('');
    setTipoPedidoSelecionado('');

    setObsFornecedor('');
    setObsInterna('');
    setVendedor('');
    setEmailVendedor('');
    setDesconto1(0);
    setDesconto2(0);
    setDesconto3(0);
    setComissao(0);
    setTotalLiq(0);

    setIdResumoPedido(0);
    setIdPedidoPrimario(0);
    setCurrentPage(1);

    setChecked(false);
    setDisabledChecked(false);
    setCheckboxIntermediario({
      disabled: false,
      checked: false,
    });

    setBotoesVisiveis({
      incluir: true,
      fechar: true,
      salvar: false,
      clonar: false,
      clonarCabecalho: true,
      novoPedido: true,
    });

    setCamposHabilitados(true);
    setTituloSubheader('Novo Pedido');
    setDadosDetalhe([]);
    window.location.replace('/DashBoardCompras#');
  }




  return (

    <Fragment>
     

      <ActionMainNovoPedido
        linkComponentAnterior={["Home"]}
        linkComponent={["Novo Pedido"]}
        // title="Novo Pedido"
        subTitle={tituloSubheader}
        // subTitle="Nome da Loja"
        
        cardVendas={true}
        valorVendas={calcularTotalDetalhe()}
        nomeVendas="Valor Bruto Pedido"
        IconVendas={MdOutlinePayment}
        iconSize={100}
        iconColor={"#fff"}
  
        cardTicketMedio={true}
        valorTicketMedio={calcularTotalDetalhe()}
        nomeTicketMedio="Valor Líquido Pedido"
        IconTicketMedio={MdOutlinePayment}
  
        cardCliente={true}
        numeroCliente={calcularTotalQuantidade()}
        nomeCliente="QTD Produtos"
        IconNumeroCliente={MdOutlinePayment}

        InputCheckBoxPedido={InputFieldCheckBox}
        labelCheckBoxPedido={"Pedido Por Intermediário"}
        checkedCheckBoxPedido={checkboxIntermediario.checked}
        valueCheckBoxPedido={checked}
        onChangeCheckBoxPedido={(e) => {
          const marcado = e.target.checked;
          setChecked(marcado);
          setCheckboxIntermediario(prev => ({ ...prev, checked: marcado }));
        }}
        disabledCheckBoxTipoPedido={checkboxIntermediario.disabled}
        

        InputSelectFornecedorComponent={InputSelectActionPedido}
        labelSelectFornecedor={"Lista Fornecedores"}
        optionsFornecedores={[
          { value: '', label: 'selecione' },
          ...dadosFornecedores.map(item => ({
            value: item.IDFORNECEDOR,
            label: `${item.NOFANTASIA} // ${item.NUCNPJ} // ${item.NORAZAOSOCIAL}`

          }))
        ]}
        valueSelectFornecedor={fornecedorSelecionado}
        onChangeSelectFornecedor={(e) => {
          // legado: onchange do #idforn → verificaDadosDoFornecedorSelecionado()
          setFornecedorSelecionado(e);
          verificaDadosDoFornecedorSelecionado(true, e);
        }}

        InputFieldDTInicioComponent={InputFieldPedido}
        labelInputDTInicio={"Data Pedido"}
        valueInputFieldDTInicio={dataPedido}
        onChangeInputFieldDTInicio={(e) => setDataPedido(e.target.value)}
       

        InputFieldDTFimComponent={InputFieldPedido}
        labelInputDTFim={"Data Entrega"}
        valueInputFieldDTFim={dataPrevisaoEntrega}
        onChangeInputFieldDTFim={(e) => setDataPrevisaoEntrega(e.target.value)}
        
        InputSelectFiscalComponent={InputSelectActionPedido}
        labelSelectFiscal={"Tipo Fiscal"}
        optionsFiscal={optionsFiscal}
        valueSelectFiscal={fiscalSelecionado}
        onChangeSelectFiscal={(e) => setFiscalSelecionado(e)}

        InputSelectEnviarComponent={InputSelectActionPedido}
        labelSelectEnviar={"Enviar"}
        optionsSelectEnviar={optionsEnviar}
        valueSelectEnviar={enviarSelecionado}
        onChangeSelectEnviar={(e) => setEnviarSelecionado(e)}

        InputSelectCompradorComponent={InputSelectActionPedido}
        labelSelectComprador={"Comprador"}
        optionsCompradores={dadosComprador.map((item) => {
          return {
            value: item.IDFUNCIONARIO,
            label: item.NOFUNCIONARIO
          }
        })}
        valueSelectComprador={compradorSelecionado}
        onChangeSelectComprador={(e) => setCompradorSelecionado(e)}
       

        InputSelectMarcasComponent={InputSelectActionPedido}
        labelSelectMarcas={"Marca"}
        optionsMarcas={dadosMarcas.map((item) => {
          return {
            value: item.IDGRUPOEMPRESARIAL,
            label: item.DSGRUPOEMPRESARIAL
          }
        })}
        valueSelectMarca={marcaSelecionada}
        onChangeSelectMarcas={(e) => setMarcaSelecionada(e)}
        
        InputSelectCondicoesPagamentos={InputSelectActionPedido}
        labelSelectCondicoesPagamentos={"Condições de Pagamento"}
        optionsCondicoesPagamentos={dadosPagamentos.map((item) => {
          return {
            value: item.IDCONDICAOPAGAMENTO,
            label: item.DSCONDICAOPAG
          } 
        })}
        valueSelectCondicoesPagamentos={condicoesPagamentosSelecionado}
        onChangeSelectCondicoesPagamentos={(e) => setCondicoesPagamentosSelecionado(e)}
        
        InputFieldObsFornecedor={InputFieldPedido}
        labelInputFieldObsFornecedor={"Observação do Fornecedor - Max. 450 caracteres"}
        valueInputFieldObsFornecedor={obsFornecedor}
        onChangeInputFieldObsFornecedor={(e) => setObsFornecedor(e.target.value)}
      

        InputFieldObsInterna={InputFieldPedido}
        labelInputFieldObsInterna={"Observação Interna - Max. 450 caracteres"}
        valueInputFieldObsInterna={obsInterna}
        onChangeInputFieldObsInterna={(e) => setObsInterna(e.target.value)}
       
        InputSelectTipoPedido={InputSelectActionPedido}
        labelSelectTipoPedido={"Tipo de Pedido"}
        optionsTipoPedido={optionsTipoPedido}
        valueSelectTipoPedido={tipoPedidoSelecionado}
        onChangeSelectTipoPedido={(e) => setTipoPedidoSelecionado(e)}

        InputFieldVendedor={InputFieldPedido}
        labelInputFieldVendedor={"Vendedor"}
        valueInputFieldVendedor={vendedor}
        onChangeInputFieldVendedor={(e) => setVendedor(e.target.value)}

        InputFieldEmailVendedor={InputFieldPedido}
        labelInputFieldEmailVendedor={"Email do Vendedor"}
        valueInputFieldEmailVendedor={emailVendedor}
        onChangeInputFieldEmailVendedor={(e) => setEmailVendedor(e.target.value)}

        InputFieldDescontoComponent1={InputFieldPedido}
        labelInputFieldDesconto1={"Desconto I(%)"}
        valueInputFieldDesconto1={desconto1}
        onChangeInputFieldDesconto1={(e) => setDesconto1(e.target.value)}
        // readOnlyDesconto1={true}

        InputFieldDescontoComponent2={InputFieldPedido}
        labelInputFieldDesconto2={"Desconto II(%)"}
        valueInputFieldDesconto2={desconto2}
        onChangeInputFieldDesconto2={(e) => setDesconto2(e.target.value)}
        // readOnlyDesconto2={true}

        InputFieldDescontoComponent3={InputFieldPedido}
        labelInputFieldDesconto3={"Desconto III(%)"}
        valueInputFieldDesconto3={desconto3}
        onChangeInputFieldDesconto3={(e) => setDesconto3(e.target.value)}
        // readOnlyDesconto3={true}

        InputFieldTotalLiq={InputFieldPedido}
        labelInputFieldTotalLiq={"Total Liquido"}
        valueInputFieldTotalLiq={formatMoeda(totalLiq)}
        onChangeInputFieldTotalLiq={(e) => setTotalLiq(e.target.value)}
        readOnlyTotalLiq={true}

        InputFieldComissao={InputFieldPedido}
        labelInputFieldComissao={"Comissão (%)"}
        valueInputFieldComissao={comissao}
        onChangeInputFieldComissao={(e) => setComissao(e.target.value)}
        // readOnlyComissao={true}

        InputTransportadora={InputFieldPedido}
        labelTransportadora={"Transportadora"}
        valueTransportadora={transportadoraSelecionada}
        onChangeTransportadora={(e) => setTransportadoraSelecionada(e.value)}
        // readOnlyTransportadora={true}

        InputFreteComponent={InputFieldPedido}
        labelFrete={"Tipo Frete"}
        valueFrete={freteSelecionado}
        onChangeFrete={(e) => setFreteSelecionado(e.value)}
        // readOnlyFrete={true}
       
        InputSelectTransportadora={InputSelectActionPedido}
        labelSelectTransportadora={"Transportadora"}
        optionsSelectTransportadora={dadosTransportador.map((item) => {
          return {
            value: item.IDTRANSPORTADORA,
            label: `${item.NUCNPJ} - ${item.NOFANTASIA}`
          }
        })}
        valueSelectTransportadora={transportadoraSelecionada}
        onChangeSelectTransportadora={(e) => setTransportadoraSelecionada(e)}

        InputSelectFreteComponent={InputSelectActionPedido}
        labelSelectFrete={"Tipo Frete"}
        optionsFrete={optionsTipoFrete}
        valueSelectFrete={freteSelecionado}
        onChangeSelectFrete={(e) => setFreteSelecionado(e)}

        Alerta={Alert}
        messageAlerta={pendenciasFornecedor}
        text
        indiceAlerta

        ButtonSearchComponent={ButtonType}
        linkNomeSearch={"Incluir Itens"}
        onButtonClickSearch={handleIncluir}
        corSearch={"primary"}
        IconSearch={MdMenu}
        styleSearch={botoesVisiveis.incluir}

        ButtonTypeCancelar={ButtonType}
        linkCancelar={"Fechar Pedido"}
        onButtonClickCancelar={handleFecharPedido}
        corCancelar={"danger"}
        IconCancelar={MdOutlineVisibility}
        styleCancelar={botoesVisiveis.fechar}

        ButtonTypeCadastro={ButtonType}
        linkNome={"Novo Pedido"}
        onButtonClickCadastro={() => handleNovoPedido()}
        corCadastro={"success"}
        IconCadastro={MdOutlineCheck}
        styleCadastro={botoesVisiveis.novoPedido}

        ButtonTypePedido={ButtonType}
        linkPedido={"Clonar Cabeçalho Pedido"}
        onButtonClickPedido={() =>  handleClonarCabecalhoPedido()}
        corPedido={"warning"}
        IconPedido={MdOutlinePictureAsPdf}
        stylePedido={botoesVisiveis.clonarCabecalho}

        ButtonTypeTXT={ButtonType}
        linkTXT={"Salvar Cabeçalho Pedido"}
        onButtonClickTXT={() => handleSalvarPedido()}
        corTXT={"info"}
        IconTXT={AiOutlineSave}
        styleTXT={botoesVisiveis.salvar}
      />

     
      <ActionListaNovoPedidos 
        dadosVisualizarPedido={dadosPedido} 
        dadosDetalhe={dadosDetalhe} 
      />

      <ModalItemPedido
        modo={MODO_ITEM.CRIAR}
        show={modalIncluirProdutoPedido}
        onFechar={() => setModalIncluirProdutoPedido(false)}
        usuarioLogado={usuarioLogado}
        pedido={{
          idPedido: idResumoPedido,
          tipoPedido: tipoPedidoSelecionado?.value,
          nomeMarca: marcaSelecionada?.label,
          idFornecedor: fornecedorSelecionado?.value,
          porIntermediario: Boolean(checkboxIntermediario?.checked ?? checked),
          // Enquanto o pedido não tem item a reposição é escolhida no modal; depois fica travada
          stReposicaoPedido: dadosDetalhe?.[0]?.STREPOSICAO || dadosUltimosPedidos?.[0]?.STREPOSICAO || ''
        }}
        onSalvo={setDadosDetalhe}
      />
      
    
    </Fragment>
  )
}
// 521 e 644