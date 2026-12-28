import React, { Fragment, useEffect, useRef, useState } from "react"
import Swal from "sweetalert2";
import axios from "axios";
import { get, post, put } from "../../../../../api/funcRequest";
import { useQueryClient } from "react-query";

export const useAtualizarMenuFilho = ({
  dadosDetalhesMenuFilho,
  usuarioLogado,
  optionsModulos,
  refetchMenuFilho,
  dadosMenuPai,
  handleClose,
  refetchModulosPrincipal
}) => {

  const [moduloSelecionado, setModuloSelecionado] = useState(null);
  const [idMenu, setIdMenu] = useState('');
  const [urlFinal, setUrlFinal] = useState('');
  const [url, setUrl] = useState('');
  const [nomeMenu, setNomeMenu] = useState('');
  const [complementoUrl, setComplementoUrl] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedModule, setSelectedModule] = useState(null)
  const [moduloUsuario, setModuloUsuario] = useState(null);
  const [situacaoMenuFilho, setSituacaoMenuFilho] = useState(null)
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
  const queryClient = useQueryClient();

  const moduloSelecionadoChange = dadosMenuPai.find((item) => item.IDMODULO == dadosDetalhesMenuFilho[0]?.IDMENUPAI);

  useEffect(() => {
    if (dadosDetalhesMenuFilho[0]) {
      setIdMenu(dadosDetalhesMenuFilho[0]?.ID);
      setModuloSelecionado({ value: moduloSelecionadoChange.IDMODULO, label: moduloSelecionadoChange.DSMENU });
      setNomeMenu(dadosDetalhesMenuFilho[0]?.DSNOME);
      setUrl(dadosDetalhesMenuFilho[0]?.URL);
      setSituacaoMenuFilho({ value: dadosDetalhesMenuFilho[0]?.STATIVO, label: dadosDetalhesMenuFilho[0]?.STATIVO == 'True' ? 'ATIVO' : 'INATIVO' });
    }

  }, [dadosDetalhesMenuFilho]);


  useEffect(() => {
    if (url && moduloSelecionado) {
      trocarModuloUrl(url, moduloSelecionado);
    }
  }, [url, moduloSelecionado]);

  const trocarModuloUrl = (url, modulo) => {
    const nomeAction = url.split("/")[2];
    const urlFinal = `/${modulo.label.toLowerCase()}/${nomeAction}`
    setUrlFinal(urlFinal);


  }

  const onSubmit = async () => {

    if (optionsModulos[0]?.ALTERAR == 'False') {
      Swal.fire({
        icon: 'error',
        title: 'Atenção',
        text: 'Você não tem permissão para alterar as permissões de usuário.',
        showConfirmButton: false,
        timer: 1500
      });
      return;
    }

    const putData = {
      DSNOME: String(nomeMenu),
      IDMENUPAI: Number(moduloSelecionado?.value),
      URL: String(urlFinal),
      STATIVO: String(situacaoMenuFilho?.value),
      ID: Number(idMenu)
    }

    try {

      const response = await put(`/menu-filho/:id`, putData);
      await queryClient.invalidateQueries('menus-usuario')
      
      Swal.fire({
        position: 'center',
        icon: 'success',
        title: 'Menu Filho atualizado com sucesso!',
        customClass: {
          container: 'custom-swal',
        },
        showConfirmButton: false,
        timer: 1500,
      });
      
      const textDados = JSON.stringify(putData);
      const textoFuncao = `MENU FILHO/ ATUALIZAR MENU FILHO`;
      const ipUsuario = await getIPUsuario();
      
      const updateData = {
        IDFUNCIONARIO: String(usuarioLogado.id),
        PATHFUNCAO: textoFuncao,
        DADOS: textDados,
        IP: ipUsuario || "INDISPONIVEL",
      };
      
      const responsePost = await post('/log-web', updateData);
      handleClose()
      refetchMenuFilho()
      refetchModulosPrincipal()
      
      return updateData.data;

    } catch (error) {

      const textDados = JSON.stringify(updateData);
      const textoFuncao = `MENU FILHO/ NOVO MENU FILHO`;
      const ipUsuario = await getIPUsuario();

      const updateData = {
        IDFUNCIONARIO: String(usuarioLogado.id),
        PATHFUNCAO: textoFuncao,
        DADOS: textDados,
        IP: ipUsuario || "INDISPONIVEL",
      };

      await post('/log-web', updateData);

      Swal.fire({
        position: 'center',
        icon: 'error',
        title: 'Erro ao atualizar menu filho',
        customClass: {
          container: 'custom-swal',
        },
        showConfirmButton: false,
        timer: 1500,
      });

      console.error('Erro ao processar permissões:', error);

      return updateData.data;

    }
  }

  return {
    moduloSelecionado,
    setModuloSelecionado,
    urlFinal,
    setUrlFinal,
    nomeMenu,
    setNomeMenu,
    idMenu,
    setIdMenu,
    currentPage,
    setCurrentPage,
    selectedModule,
    setSelectedModule,
    complementoUrl,
    setComplementoUrl,
    moduloUsuario,
    setModuloUsuario,
    situacaoMenuFilho,
    setSituacaoMenuFilho,
    onSubmit
  }
}