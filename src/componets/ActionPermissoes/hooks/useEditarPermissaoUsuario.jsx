import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { get, post, put } from "../../../api/funcRequest";

export const useEditarPermissaoUsuario = ({ usuarioLogado, optionsModulos }) => {
  const [moduloSelecionado, setModuloSelecionado] = useState('');
  const [listaModulos, setListaModulos] = useState([]);
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState('');
  const [menuPaiSelecionado, setMenuPaiSelecionado] = useState('');
  const [menuFilhoSelecionado, setMenuFilhoSelecionado] = useState([]);
  const [funcaoSelecionada, setFuncaoSelecionada] = useState('');
  const [alterar, setAlterar] = useState('False');
  const [criar, setCriar] = useState('False');
  const [nivel1, setNivel1] = useState('False');
  const [nivel2, setNivel2] = useState('False');
  const [nivel3, setNivel3] = useState('False');
  const [nivel4, setNivel4] = useState('True');
  const [administrador, setAdministrador] = useState('False');
  const [departamentoSelecionado, setDepartamentoSelecionado] = useState('');
  const [ipUsuario, setIpUsuario] = useState('');

  const navigate = useNavigate();

  const getIPUsuario = async () => {
    let usuarioIP = null;

    try {
      const { data: ipWhoisData } = await axios.get("http://ipwho.is/");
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

  useEffect(() => {
    const carregarModulos = async () => {
      try {
        const response = await get('/menu-pai');
        setListaModulos(response.data || []);
      } catch (error) {
        console.error('Erro ao carregar módulos:', error);
      }
    };

    carregarModulos();
  }, []);

  const normalizar = (texto) =>
    String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase();

  const getCampoModulo = (modulo) => {
    if (!modulo) return null;

    return (
      `IDMODULO${normalizar(modulo.DSMENU)}`
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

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

    if (departamentoSelecionado == '') {
      Swal.fire({
        type: 'error',
        title: 'Atenção',
        text: 'Selecione um departamento',
        showConfirmButton: false,
        timer: 1500
      });
      return;
    }

    if (moduloSelecionado == '') {
      Swal.fire({
        type: 'error',
        title: 'Atenção',
        text: 'Selecione um módulo',
        showConfirmButton: false,
        timer: 1500
      });
      return;
    }

    if (funcionarioSelecionado == '') {
      Swal.fire({
        type: 'error',
        title: 'Atenção',
        text: 'Selecione um funcionário',
        showConfirmButton: false,
        timer: 1500
      });
      return;
    }

    if (menuPaiSelecionado == '') {
      Swal.fire({
        type: 'error',
        title: 'Atenção',
        text: 'Selecione um menu pai',
        showConfirmButton: false,
        timer: 1500
      });
      return;
    }

    if (menuFilhoSelecionado?.length == 0) {
      Swal.fire({
        type: 'error',
        title: 'Atenção',
        text: 'Selecione um menu filho',
        showConfirmButton: false,
        timer: 1500
      });
      return;
    }

    Swal.fire({
      title: 'Verificando permissões...',
      text: 'Aguarde...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      }
    });

    try {

      const responseMenusUsuario = await get(`/menus-usuario?idUsuario=${funcionarioSelecionado.value}`);
      const menusExistentes = responseMenusUsuario.data || [];
      const menuFilhoExistentes = [];

      menusExistentes.forEach(menu => {

        if (menu.IDMENUFILHO) {
          menuFilhoExistentes.push(menu.IDMENUFILHO);
        }

        if (menu.modulos && Array.isArray(menu.modulos)) {
          menu.modulos.forEach(modulo => {
            if (modulo.menuPai && modulo.menuPai.menuFilho && Array.isArray(modulo.menuPai.menuFilho)) {
              modulo.menuPai.menuFilho.forEach(menuFilho => {
                if (menuFilho.ID) {
                  menuFilhoExistentes.push(menuFilho.ID);
                }
              });
            }
          });
        }
      });

      const menuFilhoExistentesUnicos = [...new Set(menuFilhoExistentes)];

      const menuFilhoNovos = menuFilhoSelecionado.filter(idMenuFilho =>
        !menuFilhoExistentesUnicos.includes(idMenuFilho)
      );

      if (menuFilhoNovos.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Informação',
          text: 'O funcionário já possui acesso a todos os menus selecionados.',
          showConfirmButton: false,
          timer: 2000
        }); 
        return;
      }

      const menusJaExistentes = menuFilhoSelecionado.length - menuFilhoNovos.length;
      let textoLoading = `Adicionando ${menuFilhoNovos.length} nova(s) permissão(ões)...`;
      if (menusJaExistentes > 0) {
        textoLoading += ` (${menusJaExistentes} já existente(s))`;
      }

      Swal.fire({
        title: 'Criando permissões...',
        text: textoLoading,
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading()
        }
      });

      for (let i = 0; i < menuFilhoNovos.length; i++) {
        const idMenuFilho = menuFilhoNovos[i];

        const moduloObj = listaModulos.find(
          (m) => String(m.IDMODULO) === String(moduloSelecionado)
        );

        const campoModulo = getCampoModulo(moduloObj);
        if (!campoModulo) {
          Swal.fire({
            icon: 'error',
            title: 'Atenção',
            text: 'Módulo inválido',
            showConfirmButton: false,
            timer: 1500
          });
          return;
        }
        const payload = {
          IDUSUARIO: funcionarioSelecionado.value,
          CRIAR: criar,
          ALTERAR: alterar,
          IDUSERULTIMAALTERACAO: String(usuarioLogado.id),
          ADMINISTRADOR: administrador,
          N4: 'True',
          N3: 'False',
          N2: 'False',
          N1: 'False',
          IDMENU: menuPaiSelecionado,
          IDMENUFILHO: idMenuFilho,
        };

        if (campoModulo) {
          payload[campoModulo] = String(moduloSelecionado);
        }

        const response = await post(`/criar-perfil-usuario`, payload);
        const textDados = JSON.stringify(payload);
        const textoFuncao = `PERMISSÕES USUARIO / NOVA PERMISSÃO - Item ${i + 1}/${menuFilhoNovos.length}`;

        const createData = {
          IDFUNCIONARIO: String(usuarioLogado.id),
          PATHFUNCAO: textoFuncao,
          DADOS: textDados,
          IP: ipUsuario || 'Indefinido',
        };

        await post('/log-web', createData);

      }

      const putFuncionarioData = {
        ID: funcionarioSelecionado?.value,
        DEPARTAMENTO: departamentoSelecionado?.value,
      }

      const responseFuncionario = await put('/funcionario-departamento/:id', putFuncionarioData);

      let mensagem = `${menuFilhoNovos.length} nova(s) permissão(ões) criada(s) com sucesso!`;

      if (menusJaExistentes > 0) {
        mensagem += ` (${menusJaExistentes} permissão(ões) já existia(m))`;
      }

      Swal.fire({
        icon: 'success',
        title: 'Sucesso',
        text: mensagem,
        showConfirmButton: false,
        timer: 2500
      });

    } catch (error) {
      console.error('Erro ao processar permissões:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro',
        text: 'Erro ao processar as permissões do usuário',
        showConfirmButton: false,
        timer: 1500
      });
    }
  }

  return {
    moduloSelecionado,
    setModuloSelecionado,
    funcionarioSelecionado,
    setFuncionarioSelecionado,
    menuPaiSelecionado,
    setMenuPaiSelecionado,
    menuFilhoSelecionado,
    setMenuFilhoSelecionado,
    funcaoSelecionada,
    setFuncaoSelecionada,
    alterar,
    setAlterar,
    criar,
    setCriar,
    nivel1,
    setNivel1,
    nivel2,
    setNivel2,
    nivel3,
    setNivel3,
    nivel4,
    setNivel4,
    administrador,
    setAdministrador,
    departamentoSelecionado,
    setDepartamentoSelecionado,
    handleSubmit
  }
}
