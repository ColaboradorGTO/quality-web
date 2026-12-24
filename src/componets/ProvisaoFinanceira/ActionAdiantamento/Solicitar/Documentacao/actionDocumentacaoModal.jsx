import { Fragment } from "react"
import Modal from 'react-bootstrap/Modal';
import { HeaderModal } from "../../../../Modais/HeaderModal/HeaderModal";
import { ButtonTypeModal } from "../../../../Buttons/ButtonTypeModal";
import { FooterModal } from "../../../../Modais/FooterModal/footerModal";


export const ActionDocumentacaoModal = ({
  show,
  handleClose,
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
          title={"Normas de Solicitação de Adiantamento"}
          subTitle={"Normas de Solicitação de Adiantamento"}
          handleClose={handleClose}
        />

        <Modal.Body>
          <div>
              <h1 style={{ color: "#f80000", textAlign: "center", marginBottom: "20px", fontWeight: "bold" }} >Normas de Solicitação de Adiantamento</h1>

            <p style={{ color: "#000", fontWeight: "500", fontSize: '1rem' }}>
              1- Adiantamentos só podem ser feitos sobre previsão de pelo menos 4 dias úteis para programaçção financeira. Qualquer solicitação fora desse prazo pode ser negada ou reagendada pelo departamento financeiro.
            </p>

            <p style={{ color: "#000", fontWeight: "500", fontSize: '1rem' }}>
              2- Todos os pedidos devem possuir orçamento e informações precisas como quantidade, valor, beneficiário e etc, pois se trata de um pagamento, pois caso venha a haver qualquer problema relacionado ao pagamento, a responsabilidade é exclusiva do usuário.
            </p>

            <p style={{ color: "#000", fontWeight: "500", fontSize: '1rem' }}>
              3- Todos os pedidos devem possuir notas fiscais, caso não seja apresentado uma nota fiscal, o mesmo será interiamente responsábilizado, sendo necessário assinar um termo de ciência fornecido pelo departamento financeiro onde qualquer medida admnistrativa aplicada como cobrança de impostos e etc sobre a não apresentação da nota, será resolvido por parte do solicitante.
            </p>

            <p style={{ color: "#000", fontWeight: "500", fontSize: '1rem' }}>
              4- Qualquer apresentação de divergência financeira ou fiscal da nota emitida para o pagamento não será aceito pelo departamento financeiro, onde a mesma deverá ser tratada pelo solicitanteate até sua resolução. OBS: Qualquer valor divergênte deve ser solicitado restituição a empresa,  qualquer inconformidade fiscal como o emitente da nota não ser o beneficiário do pagamento deverá ser solicitado o cancelamento da nota imediatamente.
            </p>

            <p style={{ color: "#000", fontWeight: "500",fontSize: '1rem' }}>
              5- Após o prazo de 35 dias, caso não seja apresentado a nota fiscal da solicitação de pagamento, o sistema efetuará o bloqueio permanente para novas solicitações até a regularização das pendências, ou seja, até a regularização da nota fiscal que completou 35 dias ser regularizada, não poderá mais ser feito qualquer solicitação.
            </p>


          </div>

        </Modal.Body>

        <FooterModal
          ButtonTypeFechar={ButtonTypeModal}
          onClickButtonFechar={handleClose}
          textButtonFechar={"Fechar"}
          corFechar={"secondary"}
        />

      </Modal>
    </Fragment>
  )
}