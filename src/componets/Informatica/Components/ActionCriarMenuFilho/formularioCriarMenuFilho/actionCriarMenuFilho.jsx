import { Fragment } from "react";
import Modal from 'react-bootstrap/Modal';
import { HeaderModal } from "../../../../Modais/HeaderModal/HeaderModal";
//import { FormularioEditar } from "./formularioEditar";
import { FormularioPesquisaCriarMenuFilho } from "./formulario";

export const ActionCriarMenuFilho = ({
  show,
  handleClose,
  dadosDetalhesMenuFilho,
  refetchMenuFilho,
  optionsModulos,
  usuarioLogado,
  dadosMenuPai,
  refetchModulosPrincipal,
  refetchModulos
}) => {


  return (
    <Fragment>
      <Modal
        show={show}
        onHide={handleClose}
        size="xl"
        className="modal fade"
        tabIndex={-1}
        role="dialog"
        aria-hidden="true"
      >

        <HeaderModal
          title={"Dados do Menu Filho"}
          subTitle={"Atualizar Informações do Menu Filho"}
          handleClose={handleClose}
        />

        <Modal.Body>
          <FormularioPesquisaCriarMenuFilho
            dadosMenuPai={dadosMenuPai}
            usuarioLogado={usuarioLogado}
            optionsModulos={optionsModulos}
            refetchMenuFilho={refetchMenuFilho}
            refetchModulos={refetchModulos}
            handleClose={handleClose}

          />


        </Modal.Body>

      </Modal>
    </Fragment>
  )
}
