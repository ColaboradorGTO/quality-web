import { CiLock } from "react-icons/ci";
import { FaCheck } from "react-icons/fa";

const StatusPedido = ({ cancelado, idAndamento, setor }) => {
  if (cancelado) {
    return <span className="text-danger fw-900 pl-1">CANCELADO <i className="fal fa-times ml-1"></i></span>;
  }

  if (idAndamento === 1) {
    return <span className="text-primary fw-700 pl-1">Inclusão Liberada <FaCheck /></span>;
  }

  if (idAndamento === 15) {
    return <span className="text-info fw-700 pl-1">Alteração Liberada <FaCheck /></span>;
  }

  return (
    <>
      <span className="text-warning fw-900 pl-1">Bloqueado <CiLock /></span>
      {` -> Está no Setor: ${setor}`}
    </>
  );
};

export const TituloPedido = ({ idPedido, tipo, ...status }) => (
  <>
    {`Pedido ${tipo}Nº: ${idPedido} - `}
    <StatusPedido {...status} />
  </>
);
