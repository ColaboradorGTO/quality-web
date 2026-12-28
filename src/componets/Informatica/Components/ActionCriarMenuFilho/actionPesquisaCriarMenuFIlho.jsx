import { Fragment, useEffect } from 'react';
import { ButtonType } from "../../../Buttons/ButtonType";
import { useQuery } from "react-query";
import { animacaoCarregamento, fecharAnimacaoCarregamento } from "../../../../utils/animationCarregamento";
import { get } from "../../../../api/funcRequest";
import { useState } from "react";
import { ActionMain } from "../../../Actions/actionMain";
import { ActionListaMenuFilho } from "./actionListaMenuFilho";
import { ActionCriarMenuFilho } from "./formularioCriarMenuFilho/actionCriarMenuFilho";
import { AiOutlineSearch } from "react-icons/ai";
import { BiPlus } from "react-icons/bi";
import { InputSelectAction } from "../../../Inputs/InputSelectAction";
import parceiro from "./../../../../../parceiro.json"

export const ActionPesquisaCriarMenuFilho = ({ usuarioLogado }) => {

    const [menuFilhoAtual, setMenuFilhoAtual] = useState(null);
    const [modalCriarMenuFilho, setModalCriarrMenuFilho] = useState(false)
    const [moduloSelecionado, setModuloSelecionado] = useState([])
    const [situacaoSelecionada, setSituacaoSelecionada] = useState([])

    const {
        situacao,
    } = parceiro

    useEffect(() => {
        const menuSalvo = localStorage.getItem('menuFilhoSelecionado');
        if (menuSalvo) {
            const menuParsed = JSON.parse(menuSalvo);
            setMenuFilhoAtual(menuParsed);
        }
    }, []);

    const { data: optionsModulos = [], error: errorModulos, isLoading: isLoadingModulos, refetch: refetchModulosExcecao } = useQuery(
        ['menus-usuario-excecao', menuFilhoAtual?.ID],
        async () => {
            const response = await get(`/menus-usuario-excecao?idUsuario=${usuarioLogado?.id}&idMenuFilho=${menuFilhoAtual?.ID}`);

            return response.data;
        },
        { enabled: Boolean(usuarioLogado?.id), staleTime: 60 * 60 * 1000, }
    );

    const fetchListaMenuFilho = async () => {
        const urlBase = `/listaMenusFilhos?idMenuPai=${moduloSelecionado}&stativo=${situacaoSelecionada}`;
        let urlApi = urlBase.includes('?') ? urlBase : urlBase + '?';
        urlApi = urlApi.replace('&page=1', '').replace('page=1', '');
        try {
            animacaoCarregamento('Carregando dados...', true);

            const primeiraPagina = 1;
            const primeiraResposta = await get(`${urlApi}&page=${primeiraPagina}`);
            const page = primeiraResposta.page || primeiraPagina;
            const pageSize = primeiraResposta.pageSize || 1000;
            const totalRows = primeiraResposta.rows || primeiraResposta.data?.length || 0;
            const totalPages = Math.ceil(totalRows / pageSize);

            let allData = [...(primeiraResposta.data || [])];

            if (totalPages > 1) {
                for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
                    animacaoCarregamento(`Página ${currentPage} de ${totalPages}`, true);
                    const responsePage = await get(`${urlApi}&page=${currentPage}`);
                    allData.push(...(responsePage.data || []));
                }
            }

            return allData;

        } catch (error) {
            console.error('Erro ao buscar dados da api', error);
            throw error;
        } finally {
            fecharAnimacaoCarregamento();
        }
    };

    const { data: dadosMenuFilho = [], error: errorMenuFilho, isLoading: isLoadingMenuFilho, refetch: refetchMenuFilho } = useQuery(
        'fetchListaMenuFilho',
        () => fetchListaMenuFilho(),
        { enabled: true, staleTime: 60 * 60 * 1000 }
    );

    const { data: dadosMenuPai = [], error: errorMenuPai, isLoading: isLoadingMenuPai, refetch: refetchMenuPai } = useQuery(
        ['menus-pai'],
        async () => {
            const response = await get(`/menu-pai`);

            return response.data;
        },
        { enabled: true, staleTime: 60 * 60 * 1000, }
    );

    const { data: modulosPrincipal = [], error: errorModulosPrincipal, isLoading: isLoadingModulosPrincipal, refetch: refetchModulosPrincipal } = useQuery(
        ['modulos-principal'],
        async () => {
            const response = await get(`/menus-usuario?idUsuario=${usuarioLogado?.id}`);

            return response.data;
        },
        { enabled: false }
    );

    const handleClick = () => {
        refetchMenuFilho()
    };

    return (
        <Fragment>

            <ActionMain
                linkComponentAnterior={["Home"]}
                linkComponent={["Criação de Menu Filho"]}
                title="Criação de Menu Filho"

                InputSelectMarcasComponent={InputSelectAction}
                optionsMarcas={[
                    { value: '', label: 'Selecione a Empresa' },
                    ...dadosMenuPai.map((item) => ({
                        value: item.IDMENU,
                        label: item.DSMENU
                    }))
                ]}
                labelSelectMarcas={"Modulo"}
                valueSelectMarca={moduloSelecionado}
                onChangeSelectMarcas={(e) => setModuloSelecionado(e.value)}


                InputSelectEmpresaComponent={InputSelectAction}
                optionsEmpresas={[
                    { value: '', label: 'Todos' },
                    ...situacao.map((item) => ({
                        value: item.value,
                        label: item.label
                    }))
                ]}

                labelSelectEmpresa={"Situação"}
                valueSelectEmpresa={situacaoSelecionada}
                onChangeSelectEmpresa={(e) => setSituacaoSelecionada(e.value)}

                ButtonTypeCadastro={ButtonType}
                linkNome={"Criar menu filho"}
                onButtonClickCadastro={() => { setModalCriarrMenuFilho(true) }}
                corCadastro={"info"}
                IconCadastro={BiPlus}

                ButtonSearchComponent={ButtonType}
                linkNomeSearch={"Pesquisar"}
                onButtonClickSearch={handleClick}
                corSearch={"primary"}
                IconSearch={AiOutlineSearch}

            />

            <ActionCriarMenuFilho
                show={modalCriarMenuFilho}
                handleClose={() => setModalCriarrMenuFilho(false)}
                dadosMenuPai={dadosMenuPai}
                usuarioLogado={usuarioLogado}
                optionsModulos={optionsModulos}
                refetchMenuFilho={refetchMenuFilho}
                refetchModulos={refetchModulosPrincipal}

            />

            <ActionListaMenuFilho
                dadosMenuFilho={dadosMenuFilho}
                usuarioLogado={usuarioLogado}
                optionsModulos={optionsModulos}
                refetchMenuFilho={refetchMenuFilho}
                dadosMenuPai={dadosMenuPai}
                refetchModulosPrincipal={refetchModulosPrincipal}
            />

        </Fragment>
    )
}