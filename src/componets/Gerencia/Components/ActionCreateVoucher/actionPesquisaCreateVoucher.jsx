import React, { Fragment, useEffect, useState } from "react"
import { InputField } from "../../../Buttons/Input";
import { ButtonType } from "../../../Buttons/ButtonType";
import { AiOutlineSearch } from "react-icons/ai";
import { get } from "../../../../api/funcRequest";
import { getDataAtual } from "../../../../utils/dataAtual";
import { ActionListaVoucherEmitido } from "./actionListaVoucherEmitido";
import { MdAdd } from "react-icons/md";
import Swal from "sweetalert2";
import { useQuery } from "react-query";
import { InputSelectAction } from "../../../Inputs/InputSelectAction";
import { animacaoCarregamento, fecharAnimacaoCarregamento, foiCancelado } from "../../../../utils/animationCarregamento";
import { ActionVoucherEmProcessamentoModal } from "./ActionVoucherProcessamento/actionVoucherEmProcessamentoModal";
import { ActionListaDetalhesVoucherEmitido } from "./actionListaDetalhesVoucherEmitido";
import { ActionPesquisaCreateVoucherCliente } from "./actionPesquisaCreateVoucherCliente";
import { ActionMain } from "../../../Actions/actionMain";

export const ActionPesquisaCreateVoucher = ({ usuarioLogado, optionsEmpresas }) => {
  const [actionPrincipal, setActionPrincipal] = useState(true);
  const [actionSecundaria, setActionSecundaria] = useState(false);
  const [tabelaVisivel, setTabelaVisivel] = useState(false);
  const [tabelaVisivelVoucher, setTabelaVisivelVoucher] = useState(false);
  const [tabelaVisivelVoucherSelecionados, setTabelaVisivelVoucherSelecionados] = useState(false);
  const [tabelaVendasClientes, setTabelaVendasClientes] = useState(false);
  const [dataPesquisaInicio, setDataPesquisaInicio] = useState('');
  const [dataPesquisaFim, setDataPesquisaFim] = useState('');
  const [numeroVoucher, setNumeroVoucher] = useState('');
  const [empresaSelecionada, setEmpresaSelecionada] = useState('');
  const [marcaSelecionado, setMarcaSelecionado] = useState('');
  const [dadosDetalheVoucherSelecionado, setDadosDetalheVoucherSelecionado] = useState([])
  const [modalVoucher, setModalVoucher] = useState(true);
  const [menuFilhoAtual, setMenuFilhoAtual] = useState(null);

  useEffect(() => {
    const menuSalvo = localStorage.getItem('menuFilhoSelecionado');
    if (menuSalvo) {
      const menuParsed = JSON.parse(menuSalvo);
      setMenuFilhoAtual(menuParsed);
    }
  }, []);

  const { data: optionsModulos = [], error: errorModulos, isLoading: isLoadingModulos, refetch: refetchModulos } = useQuery(
    ['menus-usuario-excecao', menuFilhoAtual?.ID],
    async () => {
      const response = await get(`/menus-usuario-excecao?idUsuario=${usuarioLogado?.id}&idMenuFilho=${menuFilhoAtual?.ID}`);

      return response.data;
    },
    { enabled: Boolean(usuarioLogado?.id), staleTime: 60 * 60 * 1000, }
  );

  useEffect(() => {
    const dadosArmazenadosVoucher = localStorage.getItem('dadosDetalheVoucher');
    if (dadosArmazenadosVoucher) {
      const dadosArmazenadosVoucherParse = JSON.parse(dadosArmazenadosVoucher);
      setDadosDetalheVoucherSelecionado(dadosArmazenadosVoucherParse);
      setTabelaVisivelVoucherSelecionados(true);
      setTabelaVisivel(false);
    }
  }, [])

  useEffect(() => {
    const dataInicio = getDataAtual()
    const dataFim = getDataAtual()
    setDataPesquisaInicio(dataInicio)
    setDataPesquisaFim(dataFim)
  }, []);


  const fetchListaVouchers = async () => {
    let numeroVoucherFormatado = numeroVoucher;
    if (numeroVoucherFormatado) {
      const partes = numeroVoucherFormatado.split('-');
      if (partes.length > 2) {
        numeroVoucherFormatado = partes.join('-');
      } else {
        numeroVoucherFormatado = numeroVoucherFormatado.replace(/[^0-9]/g, '');
      }
    }
    const idEmpresa = !numeroVoucher ? (empresaSelecionada == '' ? usuarioLogado?.IDEMPRESA : empresaSelecionada) : '';
    const idGrupoEmpresarial = usuarioLogado?.IDGRUPOEMPRESARIAL || marcaSelecionado;
    const dataInicio = !numeroVoucher ? (dataPesquisaInicio || dataPesquisaInicio) : '';
    const dataFim = !numeroVoucher ? (dataPesquisaFim || dataPesquisaFim) : '';
    const urlBase = `/detalheVoucherDados?dataPesquisaInicio=${dataInicio}&dataPesquisaFim=${dataFim}&dadosVoucher=${numeroVoucherFormatado}&idSubGrupoEmpresa=${idGrupoEmpresarial}&idEmpresa=${idEmpresa}`;

    let urlApi = urlBase.includes('?') ? urlBase : urlBase + '?';
    urlApi = urlApi.replace('&page=1', '').replace('page=1', '');
    const controller = new AbortController();
    let allData = [];

    try {
      animacaoCarregamento('Carregando dados...', true, true, () => controller.abort());

      const primeiraPagina = 1;
      const primeiraResposta = await get(`${urlApi}&page=${primeiraPagina}`, { signal: controller.signal });
      const page = primeiraResposta.page || primeiraPagina;
      const pageSize = primeiraResposta.pageSize || 1000;
      const totalRows = primeiraResposta.rows || primeiraResposta.data?.length || 0;
      const totalPages = Math.ceil(totalRows / pageSize);

      allData = [...(primeiraResposta.data || [])];

      if (totalPages > 1) {
        for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
          if (foiCancelado()) break;
          animacaoCarregamento(`Página ${currentPage} de ${totalPages}`, true, true);
          const responsePage = await get(`${urlApi}&page=${currentPage}`, { signal: controller.signal });
          allData.push(...(responsePage.data || []));
        }
      }

      return allData;
    } catch (error) {
      if (error.code === 'ERR_CANCELED') {
        return allData;
      }
      console.error('Erro ao buscar dados:', error);
      throw error;
    } finally {
      fecharAnimacaoCarregamento();
    }
  };

  const { data: dadosVoucher = [], error: errorVouchers, isLoading: isLoadingVouchers, refetch: refetchListaVouchers } = useQuery(
    ['detalheVoucherDados'],
    () => fetchListaVouchers(),
    { enabled: false, staleTime: 60 * 60 * 1000, }
  );


 const fetchListaVouchersProcessando = async () => {
   const idEmpresa = empresaSelecionada == '' ? usuarioLogado?.IDEMPRESA : empresaSelecionada;

    const urlBase = `/detalheVoucherDados?idEmpresa=${idEmpresa}&stStatus='EM ANALISE'`;
    let urlApi = urlBase.includes('?') ? urlBase : urlBase + '?';
    urlApi = urlApi.replace('&page=1', '').replace('page=1', '');

    const controller = new AbortController();
    let allData = [];

    try {
      animacaoCarregamento('Carregando dados...', true, true, () => controller.abort());

      const primeiraPagina = 1;
      const primeiraResposta = await get(`${urlApi}&page=${primeiraPagina}`, { signal: controller.signal });
      const page = primeiraResposta.page || primeiraPagina;
      const pageSize = primeiraResposta.pageSize || 1000;
      const totalRows = primeiraResposta.rows || primeiraResposta.data?.length || 0;
      const totalPages = Math.ceil(totalRows / pageSize);

      allData = [...(primeiraResposta.data || [])];

      if (totalPages > 1) {
        for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
          if (foiCancelado()) break;
          animacaoCarregamento(`Página ${currentPage} de ${totalPages}`, true, true);
          const responsePage = await get(`${urlApi}&page=${currentPage}`, { signal: controller.signal });
          allData.push(...(responsePage.data || []));
        }
      }

      return allData;
    } catch (error) {
      if (error.code === 'ERR_CANCELED') {
        return allData;
      }
      console.error('Erro ao buscar dados:', error);
      throw error;
    } finally {
      fecharAnimacaoCarregamento();
    }
  };

  const { data: dadosVoucherProcessamento = [], error: errorVouchersProcessando, isLoading: isLoadingVouchersProcessando, refetch: refetchListaVouchersProcessando } = useQuery(
    ['detalheVoucherDados'],
    () => fetchListaVouchersProcessando(),
    { enabled: true, staleTime: 60 * 60 * 1000, }
  );

  const handleClick = () => {

    setTabelaVisivel(true);
    setTabelaVendasClientes(false);
    setTabelaVisivelVoucherSelecionados(false);
    setActionPrincipal(true);
    setActionSecundaria(false);
    refetchListaVouchers()
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleClick();
    }
  };

  const handleClickCadastro = () => {
    if (optionsModulos[0]?.CRIAR == 'True') {
      setActionPrincipal(false);
      setTabelaVisivel(false);
      setActionSecundaria(true);
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Acesso Negado',
        text: 'Você não tem permissão para criar um novo voucher.',
        timer: 3000,
      });
    }
  }

  return (

    <Fragment>

      {actionPrincipal && (
        <ActionMain
          linkComponentAnterior={["Home"]}
          linkComponent={["Vouchers"]}
          title="Vouchers "
          subTitle="Nome da Loja "

          InputSelectPendenciaComponent={InputSelectAction}
          labelSelectPendencia="Selecione a Empresa"
          optionsPendencia={[
            { value: '', label: 'Todas' },
            ...optionsEmpresas?.map((empresa) => ({
              value: empresa.IDEMPRESA,
              label: empresa.NOFANTASIA,
              idGrupoEmpresarial: empresa.IDGRUPOEMPRESARIAL,
            }))
          ]}
          onChangeSelectPendencia={(e) => {
            const empresaSelecionadaObj = optionsEmpresas.find(empresa => empresa.IDEMPRESA === e.value);
            setMarcaSelecionado(empresaSelecionadaObj?.IDGRUPOEMPRESARIAL || '');
            setEmpresaSelecionada(e.value);
          }}
          valueSelectPendencia={empresaSelecionada}
          stylePendencia={optionsModulos[0]?.ADMINISTRADOR == "True"}

          InputFieldDTInicioAComponent={InputField}
          valueInputFieldDTInicioA={dataPesquisaInicio}
          labelInputDTInicioA={"Data Início"}
          onChangeInputFieldDTInicioA={(e) => setDataPesquisaInicio(e.target.value)}
          onKeyDownInputFieldDTInicioA={handleKeyPress}

          InputFieldDTFimAComponent={InputField}
          labelInputDTFimA={"Data Fim"}
          valueInputFieldDTFimA={dataPesquisaFim}
          onChangeInputFieldDTFimA={(e) => setDataPesquisaFim(e.target.value)}
          onKeyDownInputFieldDTFimA={handleKeyPress}

          InputFieldNumeroVoucherComponent={InputField}
          valueInputFieldNumeroVoucher={numeroVoucher}
          onChangeInputFieldNumeroVoucher={(e) => setNumeroVoucher(e.target.value)}
          labelInputFieldNumeroVoucher={"Nº Voucher / Nº Venda CPF/CNPJ"}

          ButtonSearchComponent={ButtonType}
          linkNomeSearch={"Pesquisar"}
          onButtonClickSearch={handleClick}
          corSearch={"primary"}
          IconSearch={AiOutlineSearch}

          ButtonTypeCadastro={"Criar Voucher"}
          linkNome={"Criar Voucher"}
          onButtonClickCadastro={handleClickCadastro}
          corCadastro={"success"}
          IconCadastro={MdAdd}

        />
      )}

      {actionSecundaria && (
        <div className="">
          <ActionPesquisaCreateVoucherCliente
            actionSecundaria={actionSecundaria}
            setActionSecundaria={setActionSecundaria}
            actionPrincipal={actionPrincipal}
            setActionPrincipal={setActionPrincipal}
            optionsModulos={optionsModulos}
            usuarioLogado={usuarioLogado}
            tabelaVisivelVoucher={tabelaVisivelVoucher}
            setTabelaVisivelVoucher={setTabelaVisivelVoucher}
            tabelaVisivelVoucherSelecionados={tabelaVisivelVoucherSelecionados}
            setTabelaVisivelVoucherSelecionados={setTabelaVisivelVoucherSelecionados}
            refetchListaVouchers={refetchListaVouchers}
          />
        </div>
      )}

      {tabelaVisivel &&
        <ActionListaVoucherEmitido
          dadosVoucher={dadosVoucher}
          usuarioLogado={usuarioLogado}
          optionsModulos={optionsModulos}
          refetchListaVouchers={refetchListaVouchers}
        />
      }

      {tabelaVisivelVoucherSelecionados && (

        <ActionListaDetalhesVoucherEmitido
          dadosDetalheVoucherSelecionado={dadosDetalheVoucherSelecionado}
          usuarioLogado={usuarioLogado}
          optionsModulos={optionsModulos}
        />
      )}

      <ActionVoucherEmProcessamentoModal
        show={modalVoucher}
        handleClose={() => setModalVoucher(false)}
        dadosVoucherProcessamento={dadosVoucherProcessamento}
        setTabelaVisivelVoucherSelecionados={setTabelaVisivelVoucherSelecionados}
        optionsModulos={optionsModulos}
        usuarioLogado={usuarioLogado}
      />

    </Fragment>
  )
} 