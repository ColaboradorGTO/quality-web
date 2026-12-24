// Regras do cabeçalho do pedido de compras (funções puras, sem React e sem HTTP).
// Equivalem às rotinas do legado: montarPayloadCabecalhoPedido, validarCamposCabecalhoPedido
// e a parte de botões/travas de retornoVisualizarPedido.
import { numeroPtBr } from "../../utils/numeroPtBr";

// Os selects guardam a opção escolhida ({ value, label })
const valorDe = (opcao) => opcao?.value;

export const BOTOES_NOVO_PEDIDO = {
  incluir: true,
  fechar: true,
  salvar: false,
  clonar: false,
  clonarCabecalho: true,
  novoPedido: true
};

export const BOTOES_PEDIDO_FECHADO = {
  incluir: false,
  fechar: false,
  salvar: false,
  clonar: false,
  clonarCabecalho: false,
  novoPedido: true
};

export const montarPayloadCabecalho = (c) => {
  const idMarca = parseInt(valorDe(c.marca));

  return {
    IDRESUMOPEDIDO: parseInt(c.idResumo || 0) || 0,
    IDGRUPOEMPRESARIAL: idMarca,
    IDSUBGRUPOEMPRESARIAL: idMarca,
    IDCOMPRADOR: parseInt(valorDe(c.comprador)),
    IDCONDICAOPAGAMENTO: parseInt(valorDe(c.condicaoPagamento)),
    IDFORNECEDOR: String(valorDe(c.fornecedor) ?? ''),
    IDTRANSPORTADORA: parseInt(valorDe(c.transportadora)),
    IDANDAMENTO: parseInt(c.andamento) || 1,
    MODPEDIDO: valorDe(c.tipoPedido) || '',
    NOVENDEDOR: c.vendedor || '',
    EEMAILVENDEDOR: c.emailVendedor || '',
    DTPEDIDO: c.dataPedido || '',
    DTPREVENTREGA: c.dataPrevisaoEntrega || '',
    TPFRETE: valorDe(c.frete) || '',
    DESCPERC01: numeroPtBr(c.desconto1),
    DESCPERC02: numeroPtBr(c.desconto2),
    DESCPERC03: numeroPtBr(c.desconto3),
    PERCCOMISSAO: numeroPtBr(c.comissao),
    VRTOTALLIQUIDO: numeroPtBr(c.totalLiquido),
    OBSPEDIDO: c.obsFornecedor || '',
    OBSPEDIDO2: c.obsInterna || '',
    DTFECHAMENTOPEDIDO: c.dataAtual,
    DTCADASTRO: c.dataAtual,
    TPARQUIVO: valorDe(c.enviar) || '',
    STDISTRIBUIDO: 'False',
    STAGRUPAPRODUTO: 'False',
    STCANCELADO: 'False',
    TPFISCAL: valorDe(c.fiscal) || '',
    STRASCUNHO: c.stRascunho || 'False',
    STPEDIDOPORINTEMEDIARIO: c.stPedidoPorIntermediario || 'False'
  };
};

// Todos os campos são obrigatórios, exceto obs, descontos, líquido, comissão e e-mail
export const camposNaoPreenchidos = (c) => {
  const obrigatorios = {
    'Fornecedor': valorDe(c.fornecedor),
    'Data Pedido': c.dataPedido,
    'Data Entrega': c.dataPrevisaoEntrega,
    'Tipo Fiscal': valorDe(c.fiscal),
    'Enviar': valorDe(c.enviar),
    'Comprador': valorDe(c.comprador),
    'Marca': valorDe(c.marca),
    'Condições de Pagamento': valorDe(c.condicaoPagamento),
    'Tipo de Pedido': valorDe(c.tipoPedido),
    'Vendedor': c.vendedor,
    'Transportadora': valorDe(c.transportadora),
    'Tipo Frete': valorDe(c.frete),
  };

  return Object.entries(obrigatorios)
    .filter(([, valor]) => !valor || String(valor).trim() === '' || String(valor) === '0')
    .map(([nome]) => nome);
};

// Botões, travas e checkbox do pedido aberto (legado: retornoVisualizarPedido)
export const calcularEstadoTela = (pedido) => {
  const idAndamento = parseInt(pedido?.IDANDAMENTO || '0', 10);
  const setor = String(pedido?.DSSETOR || '');
  const cancelado = String(pedido?.STCANCELADO || 'False').trim() === 'True';
  const migradoSap = pedido?.STMIGRADOSAP === 'True';
  const primario = pedido?.STPEDIDOPRIMARIO === 'True';
  const secundario = parseInt(pedido?.IDPEDIDOPRIMARIO || '0', 10) > 0;
  const liberado = idAndamento === 1 || idAndamento === 15;
  const bloqueado = secundario || migradoSap || cancelado || !liberado;

  let botoes = {
    incluir: false,
    fechar: false,
    salvar: false,
    clonar: migradoSap ? false : cancelado ? (idAndamento === 2 || idAndamento === 5) : setor !== 'COMPRAS',
    clonarCabecalho: true,
    novoPedido: true
  };

  if (secundario) {
    botoes = BOTOES_PEDIDO_FECHADO;
  } else if (!cancelado && setor === 'COMPRAS' && liberado) {
    botoes = { ...botoes, incluir: true, fechar: true, salvar: !bloqueado };
  }

  return {
    botoes,
    camposHabilitados: !bloqueado,
    checkbox: {
      disabled: secundario || primario || migradoSap || cancelado,
      checked: secundario || primario
    },
    titulo: {
      idPedido: String(pedido?.IDPEDIDO || ''),
      tipo: secundario ? 'Secundário ' : primario ? 'Primário ' : '',
      cancelado,
      idAndamento,
      setor
    }
  };
};
