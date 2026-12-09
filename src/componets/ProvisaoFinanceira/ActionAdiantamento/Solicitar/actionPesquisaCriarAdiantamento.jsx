import { Fragment } from "react"
import { ActionMain } from "../../../Actions/actionMain"
import { InputField } from "../../../Buttons/Input"
import { ButtonType } from "../../../Buttons/ButtonType"
import { InputSelectAction } from "../../../Inputs/InputSelectAction"
import { AiOutlineSearch } from "react-icons/ai"
import { IoMdAdd, IoMdCheckmark } from "react-icons/io"
import { ActionCadastrarModal } from "./CadastrarSolicitacao/actionCadastrarModal"
import { ActionListaAdiantamento } from "./actionListaSolicitarAdiantamento"
import { animacaoCarregamento, fecharAnimacaoCarregamento, foiCancelado } from "../../../../utils/animationCarregamento"
import { get } from "../../../../api/funcRequest"
import { useMemo } from "react"
import { useState } from "react"
import Swal from "sweetalert2"
import { Cards, filtrarPorCard } from "../../../Financeiro/Components/ActionAdiantamento/Cards/card"
import { useQuery } from "react-query"
import { ActionDocumentacaoModal } from "./Documentacao/actionDocumentacaoModal"
import { GrFormView } from "react-icons/gr"
import { usePendenciaAdiantamento } from "./hooks/usePendencia"


export const ActionPesquisaCriarAdiantamento = ({ usuarioLogado, menuFilhoAtual }) => {
  const [dataPesquisaInicio, setDataPesquisaInicio] = useState('');
  const [dataPesquisaFim, setDataPesquisaFim] = useState('');;
  const [dataInicioPagamento, setDataInicioPagamento] = useState('')
  const [dataFimPagamento, setDataFimPagamento] = useState('')
  const [statusSelecionado, setStatusSelecionado] = useState('');
  const [statusCard, setStatusCard] = useState('');
  const [modal, setModal] = useState(false)
  const [modalDocumentacao, setModalDocumentacao] = useState(false);

  const { data: optionsModulos = [], error: errorModulos, isLoading: isLoadingModulos, refetch: refetchModulos } = useQuery(
    ['menus-usuario-excecao', menuFilhoAtual?.ID],
    async () => {
      const response = await get(`/menus-usuario-excecao?idUsuario=${usuarioLogado?.id}&idMenuFilho=${menuFilhoAtual?.ID}`);

      return response.data;
    },
    { enabled: Boolean(usuarioLogado?.id), staleTime: 60 * 60 * 1000, }
  );

  const departamentoUsuario = usuarioLogado?.DEPARTAMENTO || ''

  const fetchListaVendasConciliacao = async (status = statusSelecionado, exibirCarregamento = true) => {
    if (!departamentoUsuario) {
      if (exibirCarregamento) {
        Swal.fire({
          position: 'center',
          icon: 'warning',
          title: 'Usuário sem departamento cadastrado.',
          text: 'Não é possível listar os adiantamentos.',
          customClass: { container: 'custom-swal' },
        });
      }
      return [];
    }

    const statusPagamento = status === 'PAGO' ? 'PAGO' : '';
    const statusFiltro = status === 'AGUARDANDO NOTA FISCAL' ? 'COMPROVANTE ANEXADO' : status === 'PAGO' ? '' : status;
    const urlBase = `/lista-adiantamento-departamento?dataPesquisaInicio=${dataPesquisaInicio}&dataPesquisaFim=${dataPesquisaFim}&dataInicioPagamento=${dataInicioPagamento}&dataFimPagamento=${dataFimPagamento}&status=${statusFiltro}&statusPagamento=${statusPagamento}&departamento=${encodeURIComponent(departamentoUsuario)}`;
    let urlApi = urlBase.includes('?') ? urlBase : urlBase + '?';
    urlApi = urlApi.replace('&page=1', '').replace('page=1', '');
    const controller = new AbortController();
    let allData = [];

    try {
      if (exibirCarregamento) animacaoCarregamento('Carregando dados...', true, true, () => controller.abort());

      const primeiraPagina = 1;
      const primeiraResposta = await get(`${urlApi}&page=${primeiraPagina}`, { signal: controller.signal });
      const page = primeiraResposta.page || primeiraPagina;
      const pageSize = primeiraResposta.pageSize || 1000;
      const totalRows = primeiraResposta.rows || primeiraResposta.data?.length || 0;
      const totalPages = Math.ceil(totalRows / pageSize);

      allData = [...(primeiraResposta.data || [])];

      if (totalPages > 1) {
        for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
          if (exibirCarregamento && foiCancelado()) break;
          if (exibirCarregamento) animacaoCarregamento(`Página ${currentPage} de ${totalPages}`, true, true);
          const responsePage = await get(`${urlApi}&page=${currentPage}`, { signal: controller.signal });
          allData.push(...(responsePage.data || []));
        }
      }

      return allData.filter(item => item.DEPARTAMENTO === departamentoUsuario);
    } catch (error) {
      if (error.code === 'ERR_CANCELED') {
        return allData.filter(item => item.DEPARTAMENTO === departamentoUsuario);
      }
      console.error('Erro ao buscar dados:', error);
      throw error;
    } finally {
      if (exibirCarregamento) fecharAnimacaoCarregamento();
    }
  };

  const { data: dadosAdiantamentos = [], error: errorVendasConciliacao, isLoading: isLoadingVendasConciliacao, refetch } = useQuery(
    ['provisao-lista-adiantamento-departamento', departamentoUsuario],
    () => fetchListaVendasConciliacao(),
    { enabled: false }
  );

  const { data: dadosCards = [], refetch: refetchCards } = useQuery(
    ['provisao-cards-adiantamento-departamento', departamentoUsuario],
    () => fetchListaVendasConciliacao('', false),
    { enabled: Boolean(departamentoUsuario) }
  );

  const { data: possuiNotaFiscalEmAtraso = false, refetch: refetchNotaFiscalEmAtraso } = useQuery(
    ['provisao-nota-fiscal-em-atraso', departamentoUsuario, usuarioLogado?.id],
    async () => {
      const response = await get(`/lista-adiantamento-departamento?status=${encodeURIComponent('NOTA FISCAL EM ATRASO')}&departamento=${encodeURIComponent(departamentoUsuario)}`);
      return (response?.data || []).some(item => item.IDUSUARIOCRIACAO == usuarioLogado?.id);
    },
    { enabled: Boolean(departamentoUsuario && usuarioLogado?.id) }
  );

  // Card selecionado: filtra localmente os dados já carregados nos cards (sem novo GET)
  const dadosTabela = useMemo(
    () => (statusCard ? filtrarPorCard(dadosCards, statusCard) : dadosAdiantamentos),
    [statusCard, dadosCards, dadosAdiantamentos]
  );

  const handleClickCard = (status) => {
    // clicar no card já selecionado remove o filtro
    setStatusCard((atual) => (atual === status ? '' : status));
  }

  const handleShowModal = () => {
    setModal(true)
  }

  const handleShowModalDocumentacao = () => {
    setModalDocumentacao(true)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleClick();
    }
  };

  const options = [
    { value: 'AGUARDANDO FINANCEIRO', label: 'AGUARDANDO FINANCEIRO' },
    { value: 'PAGO', label: 'PAGO' },
    { value: 'COMPROVANTE ANEXADO', label: 'COMPROVANTE ANEXADO' },
    { value: 'AGUARDANDO NOTA FISCAL', label: 'AGUARDANDO NOTA FISCAL' },
    { value: 'PAGAMENTO RECUSADO', label: 'PAGAMENTO RECUSADO' },
    { value: 'NOTA FISCAL EM ATRASO', label: 'NOTA FISCAL EM ATRASO' }
  ]

  const handleClick = () => {
    setStatusCard('')
    refetch()
    refetchCards()
    refetchNotaFiscalEmAtraso()
    refetchPendencias()
  }

  const {
    refetchPendencias
  } = usePendenciaAdiantamento({ usuarioLogado })

  return (

    <Fragment>

      <ActionMain
        linkComponentAnterior={["Home"]}
        linkComponent={["Adiantamentos Departamentos"]}
        title="Adiantamentos Departamentos"

        InputFieldDTInicioAComponent={InputField}
        labelInputDTInicioA={"Data Início Pagamento"}
        valueInputFieldDTInicioA={dataInicioPagamento}
        onChangeInputFieldDTInicioA={(e) => setDataInicioPagamento(e.target.value)}

        InputFieldDTFimAComponent={InputField}
        labelInputDTFimA={"Data Fim Pagamento"}
        valueInputFieldDTFimA={dataFimPagamento}
        onChangeInputFieldDTFimA={(e) => setDataFimPagamento(e.target.value)}

        InputFieldDTInicioComponent={InputField}
        valueInputFieldDTInicio={dataPesquisaInicio}
        labelInputFieldDTInicio={"Data Início Solicitação"}
        onChangeInputFieldDTInicio={(e) => setDataPesquisaInicio(e.target.value)}
        onKeyDownInputFieldDTInicio={handleKeyPress}

        InputFieldDTFimComponent={InputField}
        labelInputFieldDTFim={"Data Fim Solicitação"}
        valueInputFieldDTFim={dataPesquisaFim}
        onChangeInputFieldDTFim={(e) => setDataPesquisaFim(e.target.value)}
        onKeyDownInputFieldDTFim={handleKeyPress}

        InputFieldComissao={InputField}
        valueInputFieldComissao={usuarioLogado?.DEPARTAMENTO}
        labelInputFieldComissao={"Depatamento"}


        InputSelectEmpresaComponent={InputSelectAction}
        onChangeSelectEmpresa={(e) => setStatusSelecionado(e.value)}
        valueSelectEmpresa={statusSelecionado}
        optionsEmpresas={[
          { value: '', label: 'Selecione um status' },
          ...options.map((empresa) => ({
            value: empresa.value,
            label: empresa.label,
          }))
        ]}
        labelSelectEmpresa={"Status"}

        ButtonSearchComponent={ButtonType}
        linkNomeSearch={"Pesquisar"}
        onButtonClickSearch={handleClick}
        corSearch={"primary"}
        IconSearch={AiOutlineSearch}

        ButtonTypeCadastro={possuiNotaFiscalEmAtraso ? null : ButtonType}
        linkNome={"Cadastrar"}
        corCadastro={"success"}
        onButtonClickCadastro={handleShowModal}
        IconCadastro={IoMdAdd}

        ButtonTypeCancelar={ButtonType}
        linkCancelar={"Normas de Solicitação"}
        corCancelar={"info"}
        onButtonClickCancelar={handleShowModalDocumentacao}
        IconCancelar={GrFormView}
      />
      
      {possuiNotaFiscalEmAtraso && (
      
        <div className="alert alert-warning" role="alert" style={{fontSize: '15px'}}>
          <h1 style={{fontWeight: 700}}>Atenção!</h1>
            <strong style={{fontSize: '16px'}}>{usuarioLogado?.NOFUNCIONARIO}!</strong> Você não pode solicitar adiantamento, você Possui notas fiscais em atraso, entre em contato com o Gerente do Financeiro Wendel.
        </div>
      )}
      
      <Cards
        dados={dadosCards}
        statusSelecionado={statusCard}
        onClickCard={handleClickCard}
      />

      <ActionListaAdiantamento
        dadosAdiantamentos={dadosTabela}
        optionsModulos={optionsModulos}
        usuarioLogado={usuarioLogado}
        handleClick={handleClick}
      />

      <ActionCadastrarModal
        show={modal}
        handleClose={() => setModal(false)}
        handleClick={handleClick}
        optionsModulos={optionsModulos}
        usuarioLogado={usuarioLogado}
      />

      <ActionDocumentacaoModal 
        show={modalDocumentacao}
        handleClose={() => setModalDocumentacao(false)}
      />  


    </Fragment>
  )
}
