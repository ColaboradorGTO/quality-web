// Chamadas HTTP do pedido de compras. Sem regra de negócio e sem React.
import { get, post, put } from "../../api/funcRequest";

export const buscarCabecalhoPedido = (idPedido) => get(`/lista-pedidos?idPedido=${idPedido}`);

export const buscarItensPedido = (idPedido, { somenteGradeAtiva = false } = {}) =>
  get(`/lista-detalhe-pedidos?idPedido=${idPedido}${somenteGradeAtiva ? '&somenteGradeAtiva=True' : ''}`);

export const buscarUltimoPedidoDoFornecedor = (idFornecedor) =>
  get(`/lista-pedidos?pageSize=1&page=1&idFornecedor=${idFornecedor}`);

export const buscarUltimoPedidoDoComprador = (idComprador, idPedido) =>
  get(`/ultimo-pedido?idcomprador=${idComprador}&idPedido=${idPedido}`);

export const buscarFornecedor = (idFornecedor) => get(`/fornecedores?idFornecedor=${idFornecedor}`);

// Devolve o id do pedido criado
export const criarPedido = async (payload) => {
  const resposta = await post('/pedido', payload);
  const retorno = resposta?.data ?? resposta;

  return Number((Array.isArray(retorno) ? retorno[0] : retorno)?.IDRESUMOPEDIDO || 0);
};

export const atualizarPedido = (payload) => put('/atualizar-pedido/:id', payload);
export const finalizarPedido = (payload) => put('/finalizar-pedido/:id', payload);
export const clonarPedido = (payload) => post('/clonar-pedido', payload);
