// Chamadas HTTP do item do pedido de compras. Sem regra de negócio e sem React.
import { get, post, put } from "../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../services/auditLog";
import { buscarItensPedido } from "../../pedidoService";

const dadosDe = (resposta) => resposta?.data ?? [];

// ---- listas de apoio do modal -------------------------------------------------------------

export const buscarCores = async () => dadosDe(await get('/listaCores'));
export const buscarUnidadesMedida = async () => dadosDe(await get('/unidadeMedida'));
export const buscarTiposTecido = async () => dadosDe(await get('/tipoTecidos'));
export const buscarEstruturas = async () => dadosDe(await get('/subgrupo-produto'));
export const buscarLocaisExposicao = async () => dadosDe(await get('/localExposicao'));

// categoriapedido.xsjs?idtipopedido=<tipo do pedido em texto, ex.: VESTUARIO>
export const buscarCategoriasGrade = async (tipoPedido) =>
  dadosDe(await get(`/categoria-pedido?idCategoriaPedido=${tipoPedido}`));

// categorias.xsjs?idtipopedido=<tipo do pedido em texto>
export const buscarCategoriasProduto = async (tipoPedido) =>
  dadosDe(await get(`/categoriasProdutos?idTipoPedido=${tipoPedido}`));

export const buscarFabricantesDoFornecedor = async (idFornecedor) =>
  dadosDe(await get(`/vincularFabricanteFornecedor?idFornecedorPedido=${idFornecedor}`));

// vinctamcat.xsjs?idCatPeid=<categoria da grade>
export const buscarTamanhosDaCategoria = async (idCategoriaGrade) =>
  dadosDe(await get(`/vinculo-tamanho-categoria?idCategoriaPedido=${idCategoriaGrade}`));

// vincestilogrupo.xsjs?idEstGrupo=<grupo da estrutura>
export const buscarEstilosDoGrupo = async (idGrupoEstrutura) =>
  dadosDe(await get(`/vinculo-estilo-grupo?idVinculoEstilo=${idGrupoEstrutura}`));

// ---- pesquisa de produto cadastrado (reposição) -------------------------------------------

// Pagina até o fim. `aoPagina(atual, total)` informa o progresso; `signal` e `cancelado()` permitem
// cancelar: a pesquisa para e devolve o que já foi carregado.
export const buscarProdutosCadastrados = async (pesquisa, { signal, aoPagina, cancelado } = {}) => {
  const url = `/produtos-pedido?referenciaProduto=${encodeURIComponent(pesquisa)}`;
  const produtos = [];

  try {
    const primeira = await get(`${url}&page=1`, { signal });
    const pageSize = primeira?.pageSize || 1000;
    const totalRows = primeira?.rows || primeira?.data?.length || 0;
    const totalPaginas = Math.ceil(totalRows / pageSize);
    produtos.push(...dadosDe(primeira));

    for (let pagina = 2; pagina <= totalPaginas; pagina++) {
      if (cancelado?.()) break;
      aoPagina?.(pagina, totalPaginas);
      produtos.push(...dadosDe(await get(`${url}&page=${pagina}`, { signal })));
    }
  } catch (error) {
    if (error?.code !== 'ERR_CANCELED') throw error;
  }

  return produtos;
};

export const existeProdutoComMesmaDescricao = async (descricao) =>
  dadosDe(await get(`/produtos-pedido?referenciaProduto=${encodeURIComponent(descricao)}`)).length > 0;

// ---- item do pedido ------------------------------------------------------------------------

export const existeItemNoPedido = async ({ idPedido, descricao, referencia }) =>
  dadosDe(await get(
    `/lista-detalhe-pedidos?idPedido=${idPedido}&dsProduto=${encodeURIComponent(descricao)}&refProduto=${encodeURIComponent(referencia)}`
  )).length > 0;

// Item para edição + grade (vem aninhada em DETALHEPEDIDOGRADE; senão busca a lista de grade do item)
export const buscarItemParaEdicao = async (idDetalhePedido) => {
  const item = dadosDe(await get(`/lista-detalhe-pedidos?idDetalhePedido=${idDetalhePedido}`))[0] ?? null;

  if (!item) return { item: null, grade: [] };

  const grade = item.DETALHEPEDIDOGRADE
    ?? dadosDe(await get(`/lista-detalhe-pedidos-grade?idDetalhePedido=${idDetalhePedido}`));

  return { item, grade };
};

export const incluirItem = (payload) => post('/detalhe-pedido', payload);
export const editarItem = (payload) => put('/detalhe-pedido/:id', payload);

// Legado: PUT lista_pedidos.xsjs?idrespedido= recalcula os totais do pedido
export const recalcularTotaisPedido = (idPedido) => put(`/lista-pedidos/:id?IDRESUMOPEDIDO=${idPedido}`);

export const buscarItensDoPedido = async (idPedido) =>
  dadosDe(await buscarItensPedido(idPedido, { somenteGradeAtiva: true }));

export const registrarLogItem = ({ idFuncionario, pathFuncao, dados }) =>
  registrarLogAuditoria({ idFuncionario, pathFuncao, dados });
