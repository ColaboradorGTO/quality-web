// Hook único do cabeçalho do Pedido de Compras (Novo, Editar e Visualizar).
// Espelha as rotinas do legado functionPrincipalCompras.js:
// retornoVisualizarPedido, retornoDetalhesPedido, verificaDadosDoFornecedorSelecionado,
// modal_incluir_produto_pedido, salvar_pedido, Clonar_Pedido, clonarCabecalhoPedido e fechar_pedido.
import { useEffect, useMemo, useRef, useState } from "react";
import Swal from "sweetalert2";
import { useQuery } from "react-query";
import { get } from "../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../services/auditLog";
import { getDataAtual } from "../../../utils/dataAtual";
import { toFloat } from "../../../utils/toFloat";
import { formatarDataParaInput } from "../../../utils/formatarDataParaInput";
import { encontrarOpcao } from "../../../utils/encontrarOpcao";
import { optionsTipoFrete, optionsTipoPedido, optionsEnviar, optionsFiscal } from "../../../../parceiro.json";
import { montarPayloadCabecalho, camposNaoPreenchidos, calcularEstadoTela, BOTOES_NOVO_PEDIDO } from "../pedidoCabecalho";
import { TituloPedido } from "../Components/tituloPedido";
import {
  buscarCabecalhoPedido, buscarItensPedido, buscarUltimoPedidoDoFornecedor, buscarFornecedor,
  buscarUltimoPedidoDoComprador, criarPedido, atualizarPedido, finalizarPedido, clonarPedido,
} from "../pedidoService";

const LISTA_VAZIA = [];
const UMA_HORA = 60 * 60 * 1000;

const swalCarregando = (title) => Swal.fire({
  title,
  allowOutsideClick: false,
  didOpen: () => { Swal.showLoading(); }
});

const swalPergunta = (title, text = '') => Swal.fire({
  icon: 'question',
  title,
  text,
  showCancelButton: true,
  showConfirmButton: true,
  confirmButtonText: 'Sim',
  cancelButtonText: 'Não',
});

const swalResultado = (icon, title) => Swal.fire({
  position: 'center',
  icon,
  title,
  showConfirmButton: false,
  timer: 3000,
  customClass: { container: 'custom-swal' }
});

const useListaApoio = (chave, url) => useQuery(
  chave,
  async () => (await get(url)).data,
  { staleTime: UMA_HORA, cacheTime: UMA_HORA }
);

/**
 * @param novoPedido true na tela de Novo Pedido (sem pedido de origem)
 * @param dadosVisualizarPedido / dadosDetalhePedido pedido aberto (Editar / Visualizar)
 * @param setDadosVisualizarPedido / setDadosDetalhePedido opcionais: sem eles o hook guarda o pedido recarregado internamente
 */
export const usePedidoCompras = ({
  optionsModulos,
  usuarioLogado,
  dadosVisualizarPedido,
  setDadosVisualizarPedido,
  dadosDetalhePedido,
  setDadosDetalhePedido,
  novoPedido = false,
} = {}) => {
  // ------------------------------------------------------------------ pedido e itens efetivos
  const [pedidoLocal, setPedidoLocal] = useState(null);
  const [itensLocal, setItensLocal] = useState(null);
  const pedido = useMemo(() => pedidoLocal ?? dadosVisualizarPedido ?? LISTA_VAZIA, [pedidoLocal, dadosVisualizarPedido]);
  const itens = useMemo(() => itensLocal ?? dadosDetalhePedido ?? LISTA_VAZIA, [itensLocal, dadosDetalhePedido]);
  const atualizarPedidoAberto = (dados) => (setDadosVisualizarPedido ? setDadosVisualizarPedido(dados) : setPedidoLocal(dados));
  const atualizarItens = (dados) => (setDadosDetalhePedido ? setDadosDetalhePedido(dados) : setItensLocal(dados));
  const ignorarVerificacaoRef = useRef(false);

  // ------------------------------------------------------------------ estado do cabeçalho
  const [dataPesquisaInicio, setDataPesquisaInicio] = useState('');
  const [dataPesquisaFim, setDataPesquisaFim] = useState('');
  const [dataPedido, setDataPedido] = useState('');
  const [dataPrevisaoEntrega, setDataPrevisaoEntrega] = useState('');
  const [dataAtual, setDataAtual] = useState('');
  const [marcaSelecionada, setMarcaSelecionada] = useState('');
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState('');
  const [compradorSelecionado, setCompradorSelecionado] = useState('');
  const [fiscalSelecionado, setFiscalSelecionado] = useState('');
  const [enviarSelecionado, setEnviarSelecionado] = useState('');
  const [condicoesPagamentosSelecionado, setCondicoesPagamentosSelecionado] = useState('');
  const [tipoPedidoSelecionado, setTipoPedidoSelecionado] = useState('');
  const [transportadoraSelecionada, setTransportadoraSelecionada] = useState('');
  const [freteSelecionado, setFreteSelecionado] = useState('');
  const [obsFornecedor, setObsFornecedor] = useState('');
  const [obsInterna, setObsInterna] = useState('');
  const [vendedor, setVendedor] = useState('');
  const [emailVendedor, setEmailVendedor] = useState('');
  const [desconto1, setDesconto1] = useState('');
  const [desconto2, setDesconto2] = useState('');
  const [desconto3, setDesconto3] = useState('');
  const [comissao, setComissao] = useState('');
  const [totalLiq, setTotalLiq] = useState('');
  const [totalBruto, setTotalBruto] = useState(0);
  const [qtdProdutos, setQtdProdutos] = useState(0);

  const [idResumoPedido, setIdResumoPedido] = useState('');
  const [idAndamento, setIdAndamento] = useState(novoPedido ? 1 : null);
  const [idPedidoPrimario, setIdPedidoPrimario] = useState(0);
  const [stPedidoPrimario, setStPedidoPrimario] = useState('');
  const [stRascunho, setStRascunho] = useState('');
  const [pendenciasFornecedor, setPendenciasFornecedor] = useState([]);

  // ------------------------------------------------------------------ estado da tela
  const [checked, setChecked] = useState(false);
  const [disabledChecked, setDisabledChecked] = useState(!novoPedido);
  const [checkboxIntermediario, setCheckboxIntermediario] = useState({ disabled: false, checked: false });
  const [camposHabilitados, setCamposHabilitados] = useState(novoPedido);
  const [tituloSubheader, setTituloSubheader] = useState(novoPedido ? 'Novo Pedido' : '');
  const [botoesVisiveis, setBotoesVisiveis] = useState(novoPedido ? BOTOES_NOVO_PEDIDO : {
    incluir: false, fechar: false, salvar: false, clonar: false, clonarCabecalho: false, novoPedido: true
  });
  const [modalIncluirProdutoPedido, setModalIncluirProdutoPedido] = useState(false);
  const [modalPedidoNota, setModalPedidoNota] = useState(false);
  const [modalPedidoNotaSemPreco, setModalPedidoNotaSemPreco] = useState(false);
  const [arquivoGerado, setArquivoGerado] = useState(false);
  const [tabelaVisivel, setTabelaVisivel] = useState(true);
  const [tabelaCadastroProduto, setTabelaCadastroProduto] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [actionPesquisarNovoPedido, setActionPesquisarNovoPedido] = useState(false);
  const [dadosCabecalhoClonado, setDadosCabecalhoClonado] = useState([]);
  const [dadosUltimosPedidos, setDadosUltimosPedidos] = useState([]);
  const [dadosDetalheProdutoPedido, setDadosDetalheProdutoPedido] = useState([]);
  const [dadosProdutosPedido, setDadosProdutosPedido] = useState([]);

  // ------------------------------------------------------------------ listas de apoio
  const { data: dadosFornecedores = LISTA_VAZIA } = useListaApoio('fornecedores', '/fornecedores');
  const { data: dadosComprador = LISTA_VAZIA } = useListaApoio('compradores', '/compradores');
  const { data: dadosMarcas = LISTA_VAZIA } = useListaApoio('marcasLista', '/marcasLista');
  const { data: dadosPagamentos = LISTA_VAZIA } = useListaApoio('condicaoPagamento', '/condicaoPagamento');
  const { data: dadosTransportador = LISTA_VAZIA } = useListaApoio('listaTransportador', '/listaTransportador');

  useEffect(() => {
    const hoje = getDataAtual();
    setDataPesquisaInicio(hoje);
    setDataPesquisaFim(hoje);
    setDataPedido(hoje);
    setDataPrevisaoEntrega(hoje);
    setDataAtual(hoje);
  }, []);

  // ==========================================================================================
  // Abertura do pedido — legado: retornoVisualizarPedido (campos + botões/travas/título)
  // ==========================================================================================
  useEffect(() => {
    if (!pedido.length) return;

    const dados = pedido[0];
    const idPedido = dados?.IDPEDIDO || '';
    const isPedidoRN = dados?.STPEDIDOPRIMARIO == 'True';
    const idMarca = Number(dados?.IDSUBGRUPOPEDIDO || 0);
    const dtPedido = formatarDataParaInput(dados?.DTPEDIDO || dados?.DTPEDIDOFORMATADA);
    const dtEntrega = formatarDataParaInput(dados?.DTPREVENTREGA || dados?.DTPREVENTREGAFORMATADA);

    setIdResumoPedido(idPedido);
    setIdAndamento(dados?.IDANDAMENTO || '');
    setStPedidoPrimario(isPedidoRN ? 'True' : 'False');
    setIdPedidoPrimario(isPedidoRN ? Number(idPedido) : Number(dados?.IDPEDIDOPRIMARIO || 0));

    setDataPedido(dtPedido);
    setDataPrevisaoEntrega(dtEntrega);
    setDataPesquisaInicio(dtPedido);
    setDataPesquisaFim(dtEntrega);

    setMarcaSelecionada(idMarca ? { value: idMarca, label: dados?.NOFANTASIA } : '');
    setCompradorSelecionado(dados?.IDCOMPRADOR ? { value: dados.IDCOMPRADOR, label: dados?.NOMECOMPRADOR } : '');
    setFornecedorSelecionado(dados?.IDFORNECEDOR ? {
      value: dados.IDFORNECEDOR,
      label: `${dados?.NOFANTASIAFORNECEDOR} / / ${dados?.CNPJFORN} / / ${dados?.NOFORNECEDOR}`
    } : '');
    setCondicoesPagamentosSelecionado(dados?.IDCONDICAOPAGAMENTO ? { value: dados.IDCONDICAOPAGAMENTO, label: dados?.DSCONDICAOPAG } : '');
    setTransportadoraSelecionada(dados?.IDTRANSPORTADORA ? { value: dados.IDTRANSPORTADORA, label: dados?.NOMETRANSPORTADORA } : '');
    setTipoPedidoSelecionado(encontrarOpcao(optionsTipoPedido, dados?.MODPEDIDO) ?? '');
    setEnviarSelecionado(encontrarOpcao(optionsEnviar, dados?.TPARQUIVO) ?? '');
    setFiscalSelecionado(encontrarOpcao(optionsFiscal, dados?.TPFISCAL) ?? '');
    setFreteSelecionado(encontrarOpcao(optionsTipoFrete, dados?.TPFRETE) ?? '');

    setObsFornecedor(dados?.OBSPEDIDO || '');
    setObsInterna(dados?.OBSPEDIDO2 || '');
    setVendedor(dados?.NOVENDEDOR || '');
    setEmailVendedor(dados?.EEMAILVENDEDOR || '');

    const estado = calcularEstadoTela(dados);
    setBotoesVisiveis(estado.botoes);
    setCamposHabilitados(estado.camposHabilitados);
    setTituloSubheader(<TituloPedido {...estado.titulo} />);
    setCheckboxIntermediario(estado.checkbox);
    setChecked(estado.checkbox.checked);
    setDisabledChecked(estado.checkbox.disabled);
  }, [pedido]);

  // Itens carregados — legado: retornoDetalhesPedido (totais e zera descontos/comissão)
  useEffect(() => {
    if (!pedido.length) return;

    const totalItensPedido = itens.reduce((acc, item) => acc + toFloat(item?.VRTOTALDETALHEPEDIDO), 0);
    setTotalBruto(totalItensPedido);
    setTotalLiq(totalItensPedido);
    setQtdProdutos(itens.reduce((acc, item) => acc + toFloat(item?.QTDTOTAL), 0));

    setDesconto1('0');
    setDesconto2('0');
    setDesconto3('0');
    setComissao('0');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itens]);

  // Legado: visualizarPedido chama verificaDadosDoFornecedorSelecionado(false)
  useEffect(() => {
    const dados = pedido[0];
    if (!dados?.IDFORNECEDOR || !dadosFornecedores.length) return;

    if (ignorarVerificacaoRef.current) {
      ignorarVerificacaoRef.current = false;
      return;
    }

    verificaDadosDoFornecedorSelecionado(false, { value: dados.IDFORNECEDOR }, dados?.IDANDAMENTO);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido, dadosFornecedores]);

  // ==========================================================================================
  // Utilitários internos
  // ==========================================================================================
  const registrarLog = async (pathFuncao, dados) => {
    try {
      await registrarLogAuditoria({ idFuncionario: usuarioLogado?.id, pathFuncao, dados });
    } catch (error) {
      console.error('Erro ao registrar log:', error);
    }
  };

  // legado: visualizarPedido(id) / retornoVisualizarPedido
  const recarregarPedido = async (idPedido, { comItens = true, verificarFornecedor = true } = {}) => {
    if (!idPedido) return;

    const [respCabecalho, respItens] = await Promise.all([
      buscarCabecalhoPedido(idPedido),
      comItens ? buscarItensPedido(idPedido, { somenteGradeAtiva: true }) : null
    ]);

    ignorarVerificacaoRef.current = !verificarFornecedor;
    setDadosCabecalhoClonado(respCabecalho?.data || []);
    setIdResumoPedido(idPedido);
    atualizarPedidoAberto(respCabecalho?.data || []);
    if (comItens) atualizarItens(respItens?.data || []);
  };

  const cabecalho = {
    marca: marcaSelecionada,
    comprador: compradorSelecionado,
    condicaoPagamento: condicoesPagamentosSelecionado,
    fornecedor: fornecedorSelecionado,
    transportadora: transportadoraSelecionada,
    tipoPedido: tipoPedidoSelecionado,
    frete: freteSelecionado,
    enviar: enviarSelecionado,
    fiscal: fiscalSelecionado,
    vendedor, emailVendedor, dataPedido, dataPrevisaoEntrega, dataAtual,
    desconto1, desconto2, desconto3, comissao, totalLiquido: totalLiq,
    obsFornecedor, obsInterna, stRascunho
  };

  const montarPayload = ({ idResumo = idResumoPedido, andamento = idAndamento, stPedidoPorIntermediario } = {}) =>
    montarPayloadCabecalho({
      ...cabecalho,
      idResumo,
      andamento,
      stPedidoPorIntermediario: stPedidoPorIntermediario ?? (checked ? 'True' : 'False')
    });

  // ==========================================================================================
  // Fornecedor — legado: verificaDadosDoFornecedorSelecionado / exibirPendencias
  // ==========================================================================================
  const exibirPendenciasFornecedor = async (pendencias, andamento = idAndamento) => {
    setStRascunho('True');
    setPendenciasFornecedor(pendencias.map((pendencia, index) => `${index + 1} - ${pendencia}`));

    if (andamento == 1 || andamento == 15) {
      await Swal.fire({
        icon: 'warning',
        title: 'Este Pedido só poderá ser salvo como rascunho devido as pendências apresentadas',
        text: `PENDÊNCIAS: ${pendencias.map(msg => `${msg}, `).join('')}`,
        confirmButtonText: 'OK',
      });
    }

    return pendencias;
  };

  // legado: retornoPreencheDadosFornecedorNoPedido — só preenche o que vier preenchido
  const retornoDadosDoFonecedoNoPedido = (resposta) => {
    for (const dados of resposta?.data || []) {
      const email = dados?.EEMAIL || dados?.EEMAILVENDEDOR || dados?.EMAILFORN || '';
      const representante = dados?.NOREPRESENTANTE || dados?.NOREPRESETANTE || dados?.NOVENDEDOR || '';
      const tpFrete = dados?.TPFRETEPADRAO || dados?.TPFRETE || '';
      const tpArquivo = dados?.TPARQUIVOPADRAO || dados?.TPARQUIVO || '';
      const tpFiscal = dados?.TPFISCALPADRAO || dados?.TPFISCAL || '';
      const tpPedido = dados?.TPPEDIDOPADRAO || dados?.MODPEDIDO || '';
      const idCondPag = dados?.IDCONDICAOPAGAMENTO || '';
      const idTransp = dados?.IDTRANSPORTADORA || '';

      dados?.OBSPEDIDO && setObsFornecedor(dados.OBSPEDIDO);
      dados?.OBSPEDIDO2 && setObsInterna(dados.OBSPEDIDO2);
      representante && setVendedor(representante);
      email && setEmailVendedor(email);

      if (idCondPag && idCondPag != 0) {
        const cond = dadosPagamentos.find(c => String(c.IDCONDICAOPAGAMENTO) === String(idCondPag));
        setCondicoesPagamentosSelecionado({ value: idCondPag, label: dados?.DSCONDICAOPAG || cond?.DSCONDICAOPAG || idCondPag });
      }
      if (idTransp && idTransp != 0) {
        const transp = dadosTransportador.find(t => String(t.IDTRANSPORTADORA) === String(idTransp));
        setTransportadoraSelecionada({
          value: idTransp,
          label: transp ? `${transp.NUCNPJ} - ${transp.NOFANTASIA}` : (dados?.NOMETRANSPORTADORA || idTransp)
        });
      }
      (tpArquivo && tpArquivo != 0) && setEnviarSelecionado(encontrarOpcao(optionsEnviar, tpArquivo));
      (tpPedido && tpPedido != 0) && setTipoPedidoSelecionado(encontrarOpcao(optionsTipoPedido, tpPedido));
      (tpFrete && tpFrete != 0) && setFreteSelecionado(encontrarOpcao(optionsTipoFrete, tpFrete));
      (tpFiscal && tpFiscal != 0) && setFiscalSelecionado(encontrarOpcao(optionsFiscal, tpFiscal));

      (dados?.DESCPERC01 && dados.DESCPERC01 != 0) && setDesconto1(Number(dados.DESCPERC01).toFixed(2));
      (dados?.DESCPERC02 && dados.DESCPERC02 != 0) && setDesconto2(Number(dados.DESCPERC02).toFixed(2));
      (dados?.DESCPERC03 && dados.DESCPERC03 != 0) && setDesconto3(Number(dados.DESCPERC03).toFixed(2));
    }
  };

  // legado: carregarDadosDoFornecedorOuDoUltimoPedidoDoFornecedor
  const carregarDadosDoFornecedorOuDoUltimoPedidoDoFornecedor = async (idFornPedido) => {
    try {
      if (!idFornPedido) return;

      let dadosFornParaPreencher = await buscarUltimoPedidoDoFornecedor(idFornPedido);
      let respQuestion = false;

      if (dadosFornParaPreencher?.data?.length > 0) {
        Swal.close();
        const result = await swalPergunta('Deseja carregar as informações de acordo com último pedido realizado para este Fornecedor?');
        respQuestion = result.isConfirmed;
      }

      // sem pedido anterior ou "Não" → dados padrão do fornecedor
      if (!dadosFornParaPreencher?.data?.length || !respQuestion) {
        const respFornecedor = await buscarFornecedor(idFornPedido);
        const mesmoFornecedor = (f) => String(f.IDFORNECEDOR) === String(idFornPedido);
        const doFornecedor = (respFornecedor?.data || []).filter(mesmoFornecedor);
        dadosFornParaPreencher = { data: doFornecedor.length ? doFornecedor : dadosFornecedores.filter(mesmoFornecedor) };
      }

      retornoDadosDoFonecedoNoPedido(dadosFornParaPreencher);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Erro',
        text: 'Erro ao carregar os dados do fornecedor, recarregue e tente novamente!',
        customClass: { container: 'custom-swal' },
      });
    }
  };

  const verificaDadosDoFornecedorSelecionado = async (stCarregarDados = true, fornecedorParam = null, andamentoParam = idAndamento) => {
    try {
      const idForn = (fornecedorParam ?? fornecedorSelecionado)?.value;

      setPendenciasFornecedor([]);
      setStRascunho('False');

      if (!idForn || idForn == 0) return false;

      const fornecedor = dadosFornecedores.find(f => String(f.IDFORNECEDOR) === String(idForn));
      const msgPendencias = [];
      fornecedor?.STATIVOSAP != 'Y' && msgPendencias.push('Fornecedor selecionado está inativo ou não está cadastrado no SAP');
      !fornecedor?.VINCFABRICANTE && msgPendencias.push('Fornecedor selecionado está sem vinculo com Fabricante');

      if (stCarregarDados) {
        await carregarDadosDoFornecedorOuDoUltimoPedidoDoFornecedor(idForn);
      }

      if (msgPendencias.length > 0) {
        await exibirPendenciasFornecedor(msgPendencias, andamentoParam);
      }

      return true;
    } catch (error) {
      console.error('Erro ao verificar fornecedor:', error);
      Swal.fire({
        icon: 'error',
        text: 'Erro ao tentar carregar as informações do fornecedor, recarregue e tente novamente!',
        customClass: { container: 'custom-swal' },
      });
      return false;
    }
  };

  // ==========================================================================================
  // Validações
  // ==========================================================================================
  const validarCamposCabecalhoPedido = async () => {
    const faltando = camposNaoPreenchidos(cabecalho);

    if (!faltando.length) return true;

    Swal.close();
    await Swal.fire({ icon: 'warning', title: 'Preencha os campos:', text: faltando.join(', '), confirmButtonText: 'OK' });
    return false;
  };

  // legado: validarSeExistemItensCadastrados
  const validarSeExistemItensCadastrados = async (idPedido) => {
    let mensagem = '';

    try {
      const response = await buscarItensPedido(idPedido);
      if (!response?.data?.length) {
        mensagem = `Não Existem Itens cadastrados neste Pedido: ${idPedido}, Inclua os itens e tente novamente!`;
      }
    } catch (error) {
      console.error('Erro ao tentar validar os Itens do pedido', error);
      mensagem = 'Erro ao tentar validar os Itens do pedido, recarregue e tente novamente!';
    }

    if (!mensagem) return true;

    Swal.close();
    await Swal.fire({ icon: 'warning', title: mensagem, showConfirmButton: true });
    return false;
  };

  // ==========================================================================================
  // Incluir itens — legado: modal_incluir_produto_pedido
  // ==========================================================================================
  const handleIncluir = async () => {
    try {
      let idResumoPedidoAtual = Number(idResumoPedido || 0);
      const idCompradorPedidoAtual = compradorSelecionado?.value;
      const stIntermediarioOriginal = checked ? 'True' : 'False';
      let stPedidoPorIntermediario = stIntermediarioOriginal;

      swalCarregando('Validando dados, aguarde...');
      if (!(await validarCamposCabecalhoPedido())) return;

      if (idResumoPedidoAtual == 0 || (Number(idPedidoPrimario || 0) == 0 && stPedidoPorIntermediario == 'True' && (stPedidoPrimario || 'False') == 'False')) {
        Swal.close();
        const confirmacao = await swalPergunta('Deseja efetuar este pedido pelo Atacadista RN?', 'Esta ação não poderá ser desfeita!');
        if (confirmacao?.dismiss == 'close') return;

        stPedidoPorIntermediario = confirmacao.isConfirmed ? 'True' : 'False';
        setChecked(stPedidoPorIntermediario == 'True');
      }

      // legado: disabled = valor do checkbox antes da pergunta
      setCheckboxIntermediario(prev => ({
        checked: stPedidoPorIntermediario == 'True',
        disabled: !!prev?.disabled || stIntermediarioOriginal == 'True'
      }));

      swalCarregando('Carregando dados, aguarde...');

      const data = montarPayload({ idResumo: idResumoPedidoAtual, stPedidoPorIntermediario });

      if (idResumoPedidoAtual == 0) {
        idResumoPedidoAtual = await criarPedido(data);
        // legado: após criar, só recarrega o cabeçalho (retornoVisualizarPedido)
        await recarregarPedido(idResumoPedidoAtual, { comItens: false, verificarFornecedor: false });
      } else {
        await atualizarPedido(data);
      }

      const ultimoPedidoResponse = await buscarUltimoPedidoDoComprador(idCompradorPedidoAtual, idResumoPedidoAtual);
      setDadosUltimosPedidos(ultimoPedidoResponse?.data || []);
      setModalIncluirProdutoPedido(true);

      Swal.close();
      await registrarLog('COMPRAS / INCLUIR PRODUTO NO PEDIDO', data);
    } catch (error) {
      console.error(error);
      Swal.close();
      await registrarLog('COMPRAS / ERRO AO INCLUIR PRODUTO NO PEDIDO', '');
      swalResultado('error', 'Erro ao tentar incluir o produto, recarregue e tente novamente!');
    }
  };

  const onIncluirProdutoPedido = async () => {
    if (optionsModulos?.[0]?.CRIAR == 'False') {
      Swal.fire({
        icon: 'error',
        title: 'Atenção',
        html: `${usuarioLogado?.NOFUNCIONARIO} <br/> Usuário não possui permissão para incluir produtos no pedido.`,
        confirmButtonText: 'OK'
      });
      return;
    }
    return handleIncluir();
  };

  // ==========================================================================================
  // Salvar cabeçalho — legado: salvar_pedido
  // ==========================================================================================
  const handleSalvarPedido = async () => {
    let data = null;

    try {
      let idResumoAtual = Number(idResumoPedido || 0);
      if (!(await validarCamposCabecalhoPedido())) return;

      const intermediarioNovo = Number(idPedidoPrimario || 0) == 0 && checked;
      const confirmacao = await swalPergunta(
        intermediarioNovo ? 'Deseja realmente salvar e efetuar este pedido pelo Atacadista RN?' : 'Deseja realmente salvar?',
        intermediarioNovo ? 'Esta ação não poderá ser desfeita!' : ''
      );
      if (!confirmacao.isConfirmed) return;

      swalCarregando('Enviando dados, aguarde...');

      data = montarPayload({ idResumo: idResumoAtual });

      if (idResumoAtual == 0) {
        idResumoAtual = await criarPedido(data);
      } else {
        await atualizarPedido(data);
      }

      await registrarLog('COMPRAS/SALVAR CABECALHO PEDIDO', data);
      Swal.close();
      await swalResultado('success', 'Cabeçalho do Pedido Salvo com Sucesso.');

      await recarregarPedido(idResumoAtual);
    } catch (error) {
      console.error(error);
      Swal.close();
      await registrarLog('COMPRAS / ERRO AO SALVAR CABECALHO DO PEDIDO', data || '');
      swalResultado('error', 'Erro ao tentar salvar o cabeçalho do pedido!');
    }
  };

  // ==========================================================================================
  // Clonar pedido — legado: Clonar_Pedido
  // ==========================================================================================
  const handleClonarPedido = async () => {
    const data = {
      IDRESUMOPEDIDOCLONAR: parseInt(idResumoPedido),
      IDRESPCADASTRO: parseInt(usuarioLogado?.id),
    };

    try {
      swalCarregando('Validando dados, aguarde...');
      if (!(await validarCamposCabecalhoPedido())) return;
      Swal.close();

      const confirmacao = await swalPergunta('Deseja Realmente Clonar Este Pedido?', 'Você não poderá reverter esta ação!');
      if (!confirmacao.isConfirmed) return;

      swalCarregando('Clonando Pedido, aguarde...');
      await clonarPedido(data);
      await registrarLog('COMPRAS/CLONAR PEDIDO', data);

      Swal.close();
      await swalResultado('success', 'Pedido Clonado Com Sucesso!');
      window.location.replace('/DashBoardCompras');
    } catch (error) {
      console.error(error);
      Swal.close();
      await registrarLog('COMPRAS / ERRO AO CLONAR PEDIDO', data);
      swalResultado('error', 'Erro ao tentar Clonar o pedido, recarregue e tente novamente!');
    }
  };

  // ==========================================================================================
  // Clonar cabeçalho — legado: clonarCabecalhoPedido
  // ==========================================================================================
  const handleClonarCabecalhoPedido = async () => {
    try {
      const confirmacao = await swalPergunta('Deseja realmente clonar o cabeçalho e iniciar outro pedido?', 'Esta ação não poderá ser revertida!');
      if (!confirmacao.isConfirmed) return;

      const hoje = getDataAtual();
      setDataPedido(hoje);
      setDataPesquisaInicio(hoje);
      setTituloSubheader('Novo Pedido');

      // legado: oculta Fechar, Clonar e Novo Pedido; exibe Incluir e Salvar
      setBotoesVisiveis(prev => ({ ...prev, incluir: true, salvar: true, fechar: false, clonar: false, novoPedido: false }));

      setIdResumoPedido('');
      setIdPedidoPrimario(0);
      setStPedidoPrimario('False');
      setIdAndamento(1);

      setTotalLiq(0);
      setTotalBruto(0);
      setQtdProdutos(0);
      setDadosDetalheProdutoPedido([]);
      setDadosProdutosPedido([]);
      atualizarItens([]);

      setCamposHabilitados(true);
      setChecked(false);
      setDisabledChecked(true);
      setCheckboxIntermediario({ checked: false, disabled: true });

      await Swal.fire({ icon: 'info', title: 'Novo pedido iniciado!', confirmButtonText: 'OK' });

      verificaDadosDoFornecedorSelecionado(false, fornecedorSelecionado, 1);
    } catch (error) {
      console.error('Erro ao clonar cabeçalho:', error);
      Swal.fire({
        position: 'center',
        icon: 'error',
        title: 'Erro ao clonar pedido',
        text: 'Ocorreu um erro ao tentar clonar o cabeçalho. Tente novamente.',
        showConfirmButton: true,
      });
    }
  };

  // ==========================================================================================
  // Fechar pedido — legado: fechar_pedido / montarPayloadoFecharPedido
  // ==========================================================================================
  const handleFecharPedido = async () => {
    try {
      const idResumoAtual = Number(idResumoPedido || 0);
      const stRascunhoValue = stRascunho || 'False';

      swalCarregando('Validando Dados do Pedido, aguarde...');
      if (!(await validarCamposCabecalhoPedido())) return;
      if (!(await validarSeExistemItensCadastrados(idResumoAtual))) return;

      if (idResumoAtual == 0 || stRascunhoValue != 'False') {
        Swal.close();
        await Swal.fire({
          icon: 'warning',
          title: 'Pedido não pode ser Fechado',
          text: idResumoAtual == 0
            ? 'Não existe Pedido Iniciado'
            : 'Não é possivel finalizar este pedido! Solucione as pendências e tente novamente!',
          showConfirmButton: true,
        });
        return;
      }

      Swal.close();
      const confirmacao = await swalPergunta('Certeza que Deseja Finalizar o Pedido?', 'Você não poderá reverter esta ação!');
      if (!confirmacao.isConfirmed) return;

      swalCarregando('Atualizando dados, aguarde...');

      // legado: cabeçalho com IDANDAMENTO 6 e sem STPEDIDOPORINTEMEDIARIO
      // eslint-disable-next-line no-unused-vars
      const { STPEDIDOPORINTEMEDIARIO, ...data } = montarPayload({ idResumo: idResumoAtual, andamento: 6 });
      data.STRASCUNHO = stRascunhoValue;

      await finalizarPedido(data);
      await registrarLog('COMPRAS/PEDIDO FINALIZADO', data);

      Swal.close();
      await swalResultado('success', 'Pedido Fechado Com Sucesso!');
      window.location.replace('/DashBoardCompras');
    } catch (error) {
      console.error(error);
      Swal.close();
      await registrarLog('COMPRAS / ERRO AO FECHAR PEDIDO', '');
      swalResultado('error', 'Error ao tentar Finalizar o pedido, recarregue e tente novamente!');
    }
  };

  return {
    // cabeçalho
    dataPesquisaInicio, setDataPesquisaInicio,
    dataPesquisaFim, setDataPesquisaFim,
    dataPedido, setDataPedido,
    dataPrevisaoEntrega, setDataPrevisaoEntrega,
    marcaSelecionada, setMarcaSelecionada,
    fornecedorSelecionado, setFornecedorSelecionado,
    compradorSelecionado, setCompradorSelecionado,
    fiscalSelecionado, setFiscalSelecionado,
    enviarSelecionado, setEnviarSelecionado,
    condicoesPagamentosSelecionado, setCondicoesPagamentosSelecionado,
    tipoPedidoSelecionado, setTipoPedidoSelecionado,
    transportadoraSelecionada, setTransportadoraSelecionada,
    freteSelecionado, setFreteSelecionado,
    obsFornecedor, setObsFornecedor,
    obsInterna, setObsInterna,
    vendedor, setVendedor,
    emailVendedor, setEmailVendedor,
    desconto1, setDesconto1,
    desconto2, setDesconto2,
    desconto3, setDesconto3,
    comissao, setComissao,
    totalLiq, setTotalLiq,
    totalBruto, setTotalBruto,
    qtdProdutos, setQtdProdutos,
    idResumoPedido, setIdResumoPedido,
    idAndamento,
    idPedidoPrimario, setIdPedidoPrimario,
    stRascunho,
    pendenciasFornecedor,

    // tela
    checked, setChecked,
    disabledChecked, setDisabledChecked,
    checkboxIntermediario, setCheckboxIntermediario,
    camposHabilitados, setCamposHabilitados,
    tituloSubheader, setTituloSubheader,
    botoesVisiveis, setBotoesVisiveis,
    modalIncluirProdutoPedido, setModalIncluirProdutoPedido,
    modalPedidoNota, setModalPedidoNota,
    modalPedidoNotaSemPreco, setModalPedidoNotaSemPreco,
    arquivoGerado, setArquivoGerado,
    tabelaVisivel, setTabelaVisivel,
    tabelaCadastroProduto, setTabelaCadastroProduto,
    currentPage, setCurrentPage,
    pageSize, setPageSize,
    actionPesquisarNovoPedido, setActionPesquisarNovoPedido,
    dadosDetalheProdutoPedido, setDadosDetalheProdutoPedido,
    dadosProdutosPedido, setDadosProdutosPedido,

    // dados
    dadosFornecedores,
    dadosComprador,
    dadosMarcas,
    dadosPagamentos,
    dadosTransportador,
    dadosPedido: pedido,
    dadosDetalhe: itens,
    setDadosDetalhe: atualizarItens,
    dadosCabecalhoClonado,
    dadosUltimosPedidos,

    // ações
    verificaDadosDoFornecedorSelecionado,
    onIncluirProdutoPedido,
    handleIncluir,
    handleSalvarPedido,
    handleClonarPedido,
    handleClonarCabecalhoPedido,
    handleFecharPedido,
  };
};
