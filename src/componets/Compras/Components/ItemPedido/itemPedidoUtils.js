// Regras puras do item do pedido de compras (sem React e sem HTTP).
// Equivalem às rotinas do legado (functionPrincipalCompras.js):
//   atualiza_valor_QtdUnit, validarGradeamentoProduto, montarPayloadGradeProduto,
//   montarPayloadProdutoInclusao e montarPayloadProdutoEdit.
import { toFloat } from "../../../../utils/toFloat";
import { mascaraValor } from "../../../../utils/mascaraValor";

export const MODO_ITEM = { CRIAR: 'CREATE', EDITAR: 'EDIT' };

export const NOMES_BLOQUEADOS_PRODUTO_NOVO = ['NENHUM', 'NENHUMA'];

// ---------------------------------------------------------------------------
// Números
// ---------------------------------------------------------------------------

// Texto pt-BR ("1.234,56") ou número JS -> número
export const paraNumero = (valor) => {
  if (valor === null || valor === undefined || valor === '') return 0;
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0;

  const limpo = String(valor).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
  const numero = parseFloat(limpo);

  return Number.isFinite(numero) ? numero : 0;
};

// Número -> texto pt-BR com casas fixas ("" quando inválido)
export const formatarNumero = (valor, decimais = 2) => {
  if (valor === '' || valor === null || valor === undefined) return '';

  const numero = parseFloat(valor);

  if (Number.isNaN(numero)) return '';

  return numero.toLocaleString('pt-BR', {
    style: 'decimal',
    minimumFractionDigits: decimais,
    maximumFractionDigits: decimais
  });
};

// Valor vindo da API (número ou "12.5") -> texto pt-BR. Legado: mascaraValor(parseFloat(x).toFixed(2))
export const numeroParaTexto = (valor) => formatarNumero(toFloat(valor)) || '0,00';

// Máscara de digitação: "0,005" -> "0,05" em vez de "00,05"
export const mascararValor = (texto) =>
  mascaraValor(String(texto ?? '').replace(/\D/g, '').replace(/^0+(?=\d{3})/, ''));

export const apenasDigitos = (texto) => String(texto ?? '').replace(/\D/g, '');

// ---------------------------------------------------------------------------
// Valores do item
// ---------------------------------------------------------------------------

// Legado atualiza_valor_QtdUnit: descontos em cascata sobre o bruto; IPI e encargos são
// percentuais sobre o BRUTO somados ao líquido. Sem "sugerido fixo" o sugerido é 2,5x o líquido.
export const calcularValoresItem = ({
  vrBruto,
  percIpi,
  percEncargos,
  desc1,
  desc2,
  desc3,
  quantidade,
  vrSugeridoFixo
}) => {
  const bruto = paraNumero(vrBruto);

  const aposDesc1 = bruto - (bruto * paraNumero(desc1)) / 100;
  const aposDesc2 = aposDesc1 - (aposDesc1 * paraNumero(desc2)) / 100;
  const aposDesc3 = aposDesc2 - (aposDesc2 * paraNumero(desc3)) / 100;

  const liquido = aposDesc3
    + (bruto * paraNumero(percIpi)) / 100
    + (bruto * paraNumero(percEncargos)) / 100;

  const fixo = paraNumero(vrSugeridoFixo);

  return {
    vrLiquido: formatarNumero(liquido),
    vrTotal: formatarNumero(liquido * paraNumero(quantidade)),
    vrSugerido: formatarNumero(fixo === 0 ? liquido * 2.5 : fixo)
  };
};

// ---------------------------------------------------------------------------
// Bloqueios de cor e material para produto novo
// ---------------------------------------------------------------------------

const bloqueadoParaProdutoNovo = (registro, nome) =>
  String(registro?.STBLOQUEADOPARACADASTROPRODUTONOVO) === 'True'
  || NOMES_BLOQUEADOS_PRODUTO_NOVO.includes(String(nome || '').trim().toUpperCase());

export const corBloqueada = (cores = [], idCor) => {
  const cor = cores.find(c => String(c.ID_COR) === String(idCor));

  return Boolean(cor) && bloqueadoParaProdutoNovo(cor, cor.DS_COR);
};

export const materialBloqueado = (materiais = [], idMaterial) => {
  const material = materiais.find(m => String(m.IDTPTECIDO) === String(idMaterial));

  return Boolean(material) && bloqueadoParaProdutoNovo(material, material.DSTIPOTECIDO);
};

// ---------------------------------------------------------------------------
// Grade de tamanhos
// ---------------------------------------------------------------------------

export const isTamanhoDiversos = (nome = '') => {
  const texto = String(nome).toUpperCase();

  return texto === 'DIVERSOS' || texto === 'U-DIVERSOS';
};

// Legado formataValorGrade: só dígitos; em item transformado nunca zera (mínimo 1)
export const normalizarIndiceGrade = (valor, forcarMinimo = false) => {
  const indice = Number(String(valor ?? '').replace(/[^0-9]/g, '')) || 0;

  return forcarMinimo ? (indice || 1) : indice;
};

export const gradeInicial = (tamanhos = [], tamanhoPreSelecionado = null) => {
  const grade = {};

  tamanhos.forEach(({ IDTAMANHO, DSTAMANHO }) => {
    grade[String(IDTAMANHO)] = isTamanhoDiversos(DSTAMANHO) ? 1 : 0;
  });

  if (tamanhoPreSelecionado && grade[String(tamanhoPreSelecionado)] !== undefined) {
    grade[String(tamanhoPreSelecionado)] = 1;
  }

  return grade;
};

const indicesPreenchidos = (grade = {}) =>
  Object.entries(grade).filter(([, valor]) => Number(valor || 0) > 0);

export const totalIndicesGrade = (grade = {}) =>
  indicesPreenchidos(grade).reduce((total, [, valor]) => total + Number(valor), 0);

// Devolve a lista de mensagens de erro (vazia = grade válida)
export const validarGrade = ({ quantidade, grade, tamanhos = [], stReposicao }) => {
  const preenchidos = indicesPreenchidos(grade);

  if (!preenchidos.length) {
    return ['O Gradeamento de Tamanhos Não Pode Estar Zerado.'];
  }

  if (stReposicao === 'True' && preenchidos.length > 1) {
    return ['Este produto é de reposição e por isso não pode ser gradeado com mais de um tamanho.'];
  }

  const totalIndices = totalIndicesGrade(grade);
  const qtdProduto = paraNumero(quantidade);
  const inexatos = [];

  preenchidos.forEach(([id, valor]) => {
    const qtdTamanho = (qtdProduto / totalIndices) * Number(valor);

    if (!Number.isInteger(qtdTamanho)) {
      const rotulo = tamanhos.find(t => String(t.IDTAMANHO) === String(id))?.DSTAMANHO || '';

      inexatos.push(`( Tamanho: ${rotulo} , Quantidade: ${qtdTamanho.toFixed(2)} )`);
    }
  });

  return inexatos.length
    ? [`Os valores digitados no Gradeamento de Tamanhos não geram quantidades exatas para cada TAMANHO: ${inexatos.join(', ')}`]
    : [];
};

export const montarGrade = ({ quantidade, grade, detalhesGrade = {} }) => {
  const preenchidos = indicesPreenchidos(grade);
  const totalIndices = totalIndicesGrade(grade);
  const qtdProduto = paraNumero(quantidade);

  if (!preenchidos.length || totalIndices <= 0 || qtdProduto <= 0) return [];

  return preenchidos.map(([id, valor]) => ({
    IDDETALHEPEDIDOGRADE: detalhesGrade[id] ?? null,
    IDTAMANHO: parseInt(id, 10),
    INDICETAMANHO: parseInt(valor, 10),
    QTD: (qtdProduto / totalIndices) * Number(valor)
  }));
};

// Estado de cada input da grade.
//  - Diversos: sempre travado (gradeamento único)
//  - Reposição: só os tamanhos ativos do item (STATIVO == 'True') ficam liberados
export const estadoInputGrade = ({ tamanho, stReposicao, tamanhosAtivos }) => {
  if (isTamanhoDiversos(tamanho.DSTAMANHO)) return true;

  if (stReposicao === 'True') return !tamanhosAtivos?.has(String(tamanho.IDTAMANHO));

  return false;
};

// ---------------------------------------------------------------------------
// Regras de bloqueio de campos (legado: retornoEditarItemPedido)
// ---------------------------------------------------------------------------

// reposição: trava descrição, ref e selects de cadastro
// transformado (já virou produto): trava tudo, exceto ref, qtd, caixa, bruto, descontos, líquido e grade
export const regrasBloqueioItem = ({ stReposicao, stTransformado }) => {
  const reposicao = stReposicao === 'True';
  const transformado = stTransformado === 'True';

  return {
    reposicao,
    transformado,
    bloquearCadastro: reposicao || transformado,
    bloquearReferencia: reposicao,
    bloquearComplementos: transformado
  };
};

// ---------------------------------------------------------------------------
// Payloads da API
// ---------------------------------------------------------------------------

const idEstrutura = (estrutura) => parseInt(estrutura?.value);

const camposComunsPayload = (valores, grade) => {
  const bruto = paraNumero(valores.vrBruto);

  return {
    IDCOR: parseInt(valores.cor?.value),
    IDSUBGRUPOESTRUTURA: idEstrutura(valores.estrutura),
    IDCATEGORIAPEDIDO: parseInt(valores.categoriaGrade?.value),
    IDTIPOTECIDO: parseInt(valores.tipoMaterial?.value),
    IDESTILO: parseInt(valores.estilo?.value),
    IDFABRICANTE: parseInt(valores.fabricante?.value),
    IDLOCALEXPOSICAO: parseInt(valores.localExposicao?.value),
    NUREF: valores.referencia,
    DSPRODUTO: valores.descricao,
    QTDTOTAL: parseInt(paraNumero(valores.quantidade)),
    NUCAIXA: parseInt(paraNumero(valores.quantidadeCaixa)),
    UND: parseInt(valores.unidade?.value),
    VRUNITBRUTO: bruto,
    DESC01: paraNumero(valores.desc1),
    DESC02: paraNumero(valores.desc2),
    DESC03: paraNumero(valores.desc3),
    VRUNITLIQUIDO: paraNumero(valores.vrLiquido),
    VRVENDA: paraNumero(valores.vrSugerido),
    VRTOTAL: paraNumero(valores.vrTotal),
    STECOMMERCE: valores.ecommerce?.value,
    STREDESOCIAL: valores.redeSocial?.value,
    VRCUSTOPRODATUAL: paraNumero(valores.vrCusto),
    VRVENDAPRODATUAL: paraNumero(valores.vrVenda),
    OBSPRODUTO: valores.observacao || '',
    IDCATEGORIAS: parseInt(valores.categoria?.value),
    STREPOSICAO: valores.reposicao?.value,
    GRADE: grade
  };
};

// Percentuais de IPI e encargos (VRIPI/VRENCARGOS = percentual aplicado sobre o valor bruto).
const camposIpiEncargos = (valores) => {
  const bruto = paraNumero(valores.vrBruto);
  const percIpi = paraNumero(valores.percIpi);
  const percEncargos = paraNumero(valores.percEncargos);
  return {
    VRPERCIPI: percIpi,
    VRIPI: (bruto * percIpi) / 100,
    VRPERCENCARGOS: percEncargos,
    VRENCARGOS: (bruto * percEncargos) / 100
  };
};

// POST /detalhe-pedido.
export const montarPayloadInclusao = ({ valores, grade, idPedido, idFuncionario, porIntermediario, codBarras, idProduto }) => ({
  IDRESUMOPEDIDO: parseInt(idPedido),
  ...camposComunsPayload(valores, grade),
  ...camposIpiEncargos(valores),
  STRECEBIDO: 'False',
  STCANCELADO: 'False',
  STTRANSFORMADO: 'False',
  NUCODBARRAS: codBarras ? String(codBarras) : '',
  IDPRODUTO: idProduto ? String(idProduto) : '',
  IDRESPCADASTRO: parseInt(idFuncionario),
  STPEDIDOPORINTEMEDIARIO: porIntermediario ? 'True' : 'False'
});

// PUT /detalhe-pedido/:id.
export const montarPayloadEdicao = ({ valores, grade, idDetalhePedido, idFuncionario, porIntermediario, codBarras, idProduto }) => {
  return {
    idDetPedido: parseInt(idDetalhePedido),
    ...camposComunsPayload(valores, grade),
    ...camposIpiEncargos(valores),
    NUCODBARRAS: codBarras ? String(codBarras) : '',
    IDPRODUTO: idProduto ? String(idProduto) : '',
    IDRESPATUALIZACAO: parseInt(idFuncionario),
    STPEDIDOPORINTEMEDIARIO: porIntermediario ? 'True' : 'False'
  };
};

// ---------------------------------------------------------------------------
// Valores iniciais do formulário
// ---------------------------------------------------------------------------

const simNao = (valor) => ({ value: valor, label: valor === 'True' ? 'SIM' : 'NÃO' });

export const valoresIniciaisCriacao = ({ nomeMarca, stReposicaoPedido }) => ({
  nomeMarca: nomeMarca || '',
  pesquisaProduto: '',
  produtoSelecionado: null,
  reposicao: simNao(stReposicaoPedido === 'True' ? 'True' : 'False'),
  descricao: '',
  quantidade: '',
  quantidadeCaixa: '',
  referencia: '',
  fabricante: null,
  unidade: null,
  cor: null,
  tipoMaterial: null,
  categoriaGrade: null,
  estrutura: null,
  estilo: null,
  categoria: null,
  localExposicao: null,
  ecommerce: null,
  redeSocial: null,
  vrCusto: '',
  vrVenda: '',
  vrBruto: '',
  percIpi: '',
  percEncargos: '',
  desc1: '',
  desc2: '',
  desc3: '',
  vrLiquido: '',
  vrSugerido: '',
  vrSugeridoFixo: '',
  vrTotal: '',
  observacao: '',
  grade: {}
});

// Legado retornoEditarItemPedido: preenche o formulário com o item vindo de lista_detalhepedidos?id=
export const valoresIniciaisEdicao = ({ item, nomeMarca }) => {
  const stReposicao = item?.STREPOSICAO || 'False';
  const sugerido = numeroParaTexto(item?.VRVENDADETALHEPEDIDO);

  return {
    nomeMarca: nomeMarca || '',
    pesquisaProduto: '',
    produtoSelecionado: null,
    reposicao: simNao(stReposicao),
    descricao: item?.DSPRODUTO ?? '',
    quantidade: String(toFloat(item?.QTDTOTAL)),
    quantidadeCaixa: String(toFloat(item?.NUCAIXA)),
    referencia: item?.NUREF ?? '',
    fabricante: { value: item?.IDFABRICANTE, label: `${item?.IDFABRICANTE} - ${item?.DSFABRICANTE}` },
    unidade: { value: item?.IDUNIDADEMEDIDA, label: item?.DSSIGLA },
    cor: { value: item?.IDCOR, label: item?.DSCOR },
    tipoMaterial: { value: item?.IDTIPOTECIDO, label: item?.DSTIPOTECIDO },
    // #categoriaprod do legado = IDCATEGORIAPEDIDO (define os tamanhos da grade)
    categoriaGrade: {
      value: item?.IDCATEGORIAPEDIDO,
      label: `${item?.TIPOPEDIDO ?? item?.TPCATEGORIAPRODPEDIDO} - ${item?.DSCATEGORIAPEDIDO}`
    },
    // #estruturaprod do legado = IDGRUPOESTRUTURA:IDSUBGRUPOESTRUTURA
    estrutura: { value: item?.IDSUBGRUPOESTRUTURA, id: item?.IDGRUPOESTRUTURA, label: item?.DSSUBGRUPOESTRUTURA },
    estilo: { value: item?.IDESTILO, label: `${item?.IDESTILO} - ${item?.DSESTILO}` },
    // #prodcategorias do legado = CATEGORIAPROD (IDCATEGORIAS)
    categoria: { value: item?.CATEGORIAPROD, label: `${item?.CATEGORIAPROD} - ${item?.DSCATEGORIAPROD} - ${item?.TPCATEGORIAPROD}` },
    localExposicao: { value: item?.IDLOCALEXPOSICAO, label: item?.DSLOCALEXPOSICAO },
    ecommerce: simNao(item?.STECOMMERCE),
    redeSocial: simNao(item?.STREDESOCIAL),
    vrCusto: numeroParaTexto(item?.VRCUSTOPRODATUAL),
    vrVenda: numeroParaTexto(item?.VRVENDAPRODATUAL),
    vrBruto: numeroParaTexto(item?.VRUNITBRUTODETALHEPEDIDO),
    percIpi: numeroParaTexto(item?.PCIPI),
    percEncargos: numeroParaTexto(item?.PCENCARGOS),
    desc1: numeroParaTexto(item?.DESC01),
    desc2: numeroParaTexto(item?.DESC02),
    desc3: numeroParaTexto(item?.DESC03),
    vrLiquido: numeroParaTexto(item?.VRUNITLIQDETALHEPEDIDO),
    vrSugerido: sugerido,
    // legado: $('#vrunitsugfixo').val(vrVendaProdPedido) — evita que o recálculo sobrescreva com 2,5x
    vrSugeridoFixo: sugerido,
    vrTotal: numeroParaTexto(item?.VRTOTALDETALHEPEDIDO),
    observacao: item?.OBSPRODUTO ?? '',
    grade: {}
  };
};

// Grade do item em edição (DETALHEPEDIDOGRADE). Legado: só preenche/libera os registros STATIVO == 'True'.
export const estadoGradeEdicao = (registros = []) => {
  const grade = {};
  const detalhesGrade = {};
  const tamanhosAtivos = new Set();

  registros.forEach(({ IDTAMANHO, IDDETALHEPEDIDOGRADE, INDICETAMANHO, STATIVO }) => {
    const id = String(IDTAMANHO);

    detalhesGrade[id] = Number(IDDETALHEPEDIDOGRADE) || null;

    if (STATIVO === 'True') {
      grade[id] = Number(INDICETAMANHO) || 0;
      tamanhosAtivos.add(id);
    }
  });

  return { grade, detalhesGrade, tamanhosAtivos };
};
