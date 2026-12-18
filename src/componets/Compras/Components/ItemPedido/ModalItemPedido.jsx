import { Modal } from "react-bootstrap";
import { HeaderModal } from "../../../Modais/HeaderModal/HeaderModal";
import { FormularioItemPedido } from "./FormularioItemPedido";
import { MODO_ITEM } from "./itemPedidoUtils";
import { useItemPedido } from "./useItemPedido";

// O conteúdo só monta com o modal aberto: cada abertura começa com formulário e queries novos.
const ConteudoModalItemPedido = ({ modo, pedido, idDetalhePedido, usuarioLogado, onSalvo, onFechar }) => {
  const form = useItemPedido({ modo, show: true, pedido, idDetalhePedido, usuarioLogado, onSalvo, onFechar });
  const editando = modo === MODO_ITEM.EDITAR;

  const titulo = (
    <>
      Pedido {form.stReposicao === 'True'
        ? <>de <label className="text-danger">REPOSIÇÃO</label></>
        : <>de Produtos <label className="text-info">NOVOS</label></>}
      {' '}para {pedido.tipoPedido} Nº <b>{pedido.idPedido}</b>{' '}
    </>
  );

  return (
    <>
      <HeaderModal
        title={titulo}
        subTitle={editando ? 'Edição de Itens do Pedido' : 'Inclusão de Itens do Pedido'}
        handleClose={onFechar}
      />

      <Modal.Body>
        {form.carregando && <p className="text-center my-4">Carregando dados do item, aguarde...</p>}

        {form.erroAoCarregar && (
          <div className="alert alert-danger">
            Erro ao carregar os dados do item, feche e tente novamente!
          </div>
        )}

        {!form.carregando && !form.erroAoCarregar && (
          <FormularioItemPedido form={form} onFechar={onFechar} />
        )}
      </Modal.Body>
    </>
  );
};

/**
 * Modal único para incluir e editar item do pedido de compras.
 *
 * @param {'CREATE'|'EDIT'} modo
 * @param {object} pedido  { idPedido, tipoPedido, nomeMarca, idFornecedor, porIntermediario, stReposicaoPedido }
 *   tipoPedido é o texto (MODPEDIDO, ex.: "VESTUARIO") usado pelas listas de categorias
 * @param {number} [idDetalhePedido]  obrigatório no modo EDIT
 * @param {(itens: object[]) => void} onSalvo  recebe a lista atualizada de itens do pedido
 */
export const ModalItemPedido = ({ modo, show, onFechar, pedido, idDetalhePedido, usuarioLogado, onSalvo }) => (
  <Modal show={show} onHide={onFechar} size="xl" centered>
    {show && (
      <ConteudoModalItemPedido
        key={`${modo}-${idDetalhePedido ?? 'novo'}`}
        modo={modo}
        pedido={pedido}
        idDetalhePedido={idDetalhePedido}
        usuarioLogado={usuarioLogado}
        onSalvo={onSalvo}
        onFechar={onFechar}
      />
    )}
  </Modal>
);
