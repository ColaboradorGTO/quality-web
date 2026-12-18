import Swal from "sweetalert2";
import { get, post, put } from "../../../../../../api/funcRequest";
import { useState } from "react";
import axios from "axios";

export const useProdutoPedido = ({ usuarioLogado, handleClick, setDadosDetalhePedido, setDadosVisualizarPedido }) => {
    const [ipUsuario, setIpUsuario] = useState('');

    const getIPUsuario = async () => {
        let usuarioIP = null;

        try {
            const { data: ipWhoisData } = await axios.get("https://ifconfig.me/ip");
            usuarioIP = ipWhoisData?.ip;
        } catch (error) {
            console.error("Erro ao buscar IP via ipwho.is:", error);
        }

        if (!usuarioIP) {
            try {
                const { data: ipifyData } = await axios.get("https://api.ipify.org?format=json");
                usuarioIP = ipifyData?.ip;
            } catch (error) {
                console.error("Erro ao buscar IP via ipify.org:", error);
            }
        }
        setIpUsuario(usuarioIP);
        return usuarioIP;
    };

    const handleAtivarCancelarProdutoPedido = async (row, status) => {
        
        // legado: modal_Cancelar_Produto_Pedido
        const stCancelar = status === 'True';
        let txtAcao = stCancelar ? 'Cancelar' : 'Ativar';
        let textoCancelaPedido = stCancelar ? 'PRODUTO CANCELADO PELO COMPRADOR' : 'PRODUTO ATIVADO PELO COMPRADOR';
        let msgRetorno = stCancelar ? 'Cancelado' : 'Ativado';
        let textoFuncao = stCancelar ? 'COMPRAS/CANCELAR PRODUTO DO PEDIDO' : 'COMPRAS/ATIVAR PRODUTO DO PEDIDO';

        const putData = {
            IDDETALHEPEDIDO: parseInt(row?.IDDETPEDIDO),
            STCANCELADO: status,
            IDRESPCANCELAMENTO: parseInt(usuarioLogado.id),
            TXTOBSCANCELAMENTO: textoCancelaPedido,
            IDRESUMOPEDIDO: parseInt(row?.IDPEDIDO),
        }

        try {
           const confirmacao = await Swal.fire({
                title: `Certeza que Deseja ${txtAcao} esse Produto do Pedido?`,
                text: 'Você não poderá reverter esta ação!',
                icon: 'warning',
                showCancelButton: true,
                showConfirmButton: true,
                cancelButtonText: 'Cancelar',
                confirmButtonText: 'OK',
                customClass: {
                    confirmButton: 'btn btn-primary ms-2',
                    cancelButton: 'btn btn-danger me-2'
                },
                buttonsStyling: false,
            })

            if (!confirmacao.isConfirmed) {
                return;
            }

            const response = await put('/atualizacao-status-produto-pedido/:id', putData)
            const textDados = JSON.stringify(putData)
            const ipUsuario = await getIPUsuario();
         
            const postData = {
                IDFUNCIONARIO: String(usuarioLogado.id),
                PATHFUNCAO: textoFuncao,
                DADOS: textDados,
                IP: ipUsuario || 'Indisponível'
            }
            
            await post('/log-web', postData)
            
            
                try {
                  const responsePedidos = await get(`/lista-pedidos?idPedido=${row?.IDPEDIDO}`)
                  const responseDetlhe = await get(`/lista-detalhe-pedidos?idPedido=${row?.IDPEDIDO}&somenteGradeAtiva=True`)
                  if (responsePedidos.data && responseDetlhe.data) {
                    setDadosVisualizarPedido(responsePedidos.data)
                    setDadosDetalhePedido(responseDetlhe.data)
                  } else {
                    Swal.fire({
                      icon: 'error',
                      title: 'Erro',
                      text: 'Não foi possível obter os dados do pedido.',
                    })
                    return;
                  }
                } catch (error) {
                  console.log(error, "não foi possivel pegar os dados da tabela ")
                }
              

            Swal.fire({
                icon: 'success',
                title: 'Sucesso',
                text: `Produto ${msgRetorno} do Pedido: ${row?.IDPEDIDO} com Sucesso!`,
            });
       
            return response.data;
        } catch (error) {
            const textDados = JSON.stringify(putData)
            let textoFuncao =  'COMPRAS/ERRO AO ATUALIZAR STATUS DO PEDDIO';
            const ipUsuario = await getIPUsuario();
            const postData = {
                IDFUNCIONARIO: String(usuarioLogado.id),
                PATHFUNCAO: textoFuncao,
                DADOS: textDados,
                IP: ipUsuario || 'Indisponível'
            }

            const responsePost = await post('/log-web', postData)
            Swal.fire({
                icon: 'error',
                title: 'Erro',
                text: 'Erro ao tentar excluir o produto, recarregue e tente novamente!',
            });

            return responsePost.data;
        }
            
        
    }


    return { handleAtivarCancelarProdutoPedido };
}