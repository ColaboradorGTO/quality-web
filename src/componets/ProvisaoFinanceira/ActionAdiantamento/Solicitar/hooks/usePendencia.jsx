import { useEffect, useRef } from "react";
import { useQuery } from "react-query";
import { get, post } from "../../../../../api/funcRequest";
import Swal from "sweetalert2";
import { registrarLogAuditoria } from "../../../../../services/auditLog";

// Avisa o solicitante quando faltam até X dias (ou já venceu) o fim da prestação de contas (DTFIMSOLICITACAO)
const DIAS_ANTECEDENCIA_ALERTA = 10;
// Status em que não há pendência de nota fiscal
const STATUS_SEM_PENDENCIA = ['AGUARDANDO FINANCEIRO', 'REPROVADO', 'PAGAMENTO RECUSADO'];
const INTERVALO_MONITORAMENTO = 30 * 60 * 1000; // 30 minutos
const INTERVALO_ALERTA = 30 * 60 * 1000; // intervalo mínimo entre exibições do alerta

const chaveUltimoAlerta = (idUsuario) => `pendenciaAdiantamento:ultimoAlerta:${idUsuario ?? 'anon'}`;

const lerUltimoAlerta = (idUsuario) => Number(localStorage.getItem(chaveUltimoAlerta(idUsuario))) || 0;

const gravarUltimoAlerta = (idUsuario) => localStorage.setItem(chaveUltimoAlerta(idUsuario), String(Date.now()));

const converterData = (data) => {
    if (!data) return null;
    const texto = String(data).trim();

    // DD/MM/YYYY
    const br = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (br) return new Date(Number(br[3]), Number(br[2]) - 1, Number(br[1]));

    // YYYY-MM-DD (com ou sem hora)
    const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

    const dt = new Date(texto);
    return isNaN(dt.getTime()) ? null : dt;
};

// Dias que faltam até a data (negativo quando já venceu)
const diasAte = (data) => {
    const dtFim = converterData(data);
    if (!dtFim) return null;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    dtFim.setHours(0, 0, 0, 0);
    return Math.round((dtFim - hoje) / (1000 * 60 * 60 * 24));
};

const formatarData = (data) => {
    const dt = converterData(data);
    return dt ? dt.toLocaleDateString('pt-BR') : '';
};

const descreverPrazo = (dias) => {
    if (dias === null) return '';
    if (dias > 0) return `restam <b>${dias}</b> dia(s)`;
    if (dias === 0) return 'vence <b>hoje</b>';
    return `vencido há <b>${Math.abs(dias)}</b> dia(s)`;
};

// Pendência: nota fiscal/termo ainda não anexados e o fim da prestação de contas (DTFIMSOLICITACAO) está próximo ou vencido
const ehPendente = (item) => {
    if (item.STATIVO != 'True') return false;
    if (item.STFIMSOLICITACAO == 'False') return false; // solicitante já finalizou
    if (STATUS_SEM_PENDENCIA.includes(item.STATUS)) return false;
    if (String(item.ANEXONOTAFISCAL || '').trim() !== '') return false; // nota fiscal ou termo assinado já anexado

    const diasRestantes = diasAte(item.DTFIMSOLICITACAO);
    return diasRestantes !== null && diasRestantes <= DIAS_ANTECEDENCIA_ALERTA;
};

export const usePendenciaAdiantamento = ({
    usuarioLogado
}) => {
    const swalAberto = useRef(false);
    const pendentesRef = useRef([]);
    const timerRef = useRef(null);
    const montado = useRef(true);
    const departamentoUsuario = usuarioLogado?.DEPARTAMENTO || '';

    const { data: adiantamentosPendentes = [], dataUpdatedAt, refetch: refetchPendencias } = useQuery(
        ['provisao-monitorar-pendencia-adiantamento', departamentoUsuario],
        async () => {
            const urlApi = `/lista-adiantamento-departamento?departamento=${encodeURIComponent(departamentoUsuario)}`;
            const primeiraResposta = await get(`${urlApi}&page=1`);
            const pageSize = primeiraResposta?.pageSize || 1000;
            const totalRows = primeiraResposta?.rows || primeiraResposta?.data?.length || 0;
            const totalPages = Math.ceil(totalRows / pageSize);

            const allData = [...(primeiraResposta?.data || [])];
            for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
                const responsePage = await get(`${urlApi}&page=${currentPage}`);
                allData.push(...(responsePage?.data || []));
            }

            return allData.filter(item => item.DEPARTAMENTO === departamentoUsuario && ehPendente(item));
        },
        {
            enabled: Boolean(departamentoUsuario),
            refetchInterval: INTERVALO_MONITORAMENTO,
            refetchIntervalInBackground: false,
            refetchOnWindowFocus: false,
            refetchOnMount: true,
            staleTime: INTERVALO_MONITORAMENTO,
        }
    );

    pendentesRef.current = adiantamentosPendentes;

    const agendarVerificacao = (delay = 1000) => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => exibirPendencias(), delay);
    };

    // Exibe o swal no máximo a cada 30 minutos enquanto houver pendência;
    // se outro Swal (ex: carregamento) estiver aberto, aguarda ele fechar
    const exibirPendencias = () => {
        if (!montado.current || swalAberto.current) return;

        const pendentes = pendentesRef.current;
        if (!pendentes.length) return;

        const restante = INTERVALO_ALERTA - (Date.now() - lerUltimoAlerta(usuarioLogado?.id));
        if (restante > 0) {
            agendarVerificacao(restante);
            return;
        }

        if (Swal.isVisible()) {
            agendarVerificacao();
            return;
        }

        onPendencia(pendentes);
    };

    const onPendencia = async (adiantamentosPendentes) => {
        if (!adiantamentosPendentes?.length || swalAberto.current) return;

        swalAberto.current = true;

        const listaHtml = adiantamentosPendentes
            .map(item => `<li>Adiantamento <b>${item.DESCRICAO}</b> — prazo final da prestação de contas em <b>${formatarData(item.DTFIMSOLICITACAO)}</b> (${descreverPrazo(diasAte(item.DTFIMSOLICITACAO))})</li>`)
            .join('');

        const { value: accept } = await Swal.fire({
            title: 'Pendência de Nota Fiscal',
            icon: 'warning',
            html: `
                ${usuarioLogado?.NOFUNCIONARIO || ''}, </br> 
                você possui adiantamento(s) sem nota fiscal com o prazo final da prestação de contas vencendo em até ${DIAS_ANTECEDENCIA_ALERTA} dias:
                <ul style="text-align: left; margin-top: 10px;">${listaHtml}</ul>
                Após o prazo final, seu usuário será bloqueado para novas solicitações. Regularize suas pendências para evitar o bloqueio.
            `,
            input: 'checkbox',
            inputValue: 0,
            inputPlaceholder: 'Estou ciente da pendência de nota fiscal',
            confirmButtonText: 'Continuar&nbsp;→',
            allowOutsideClick: false,
            allowEscapeKey: false,
            inputValidator: (result) => {
                return !result && 'Você precisa confirmar que está ciente da pendência';
            },
            customClass: {
                container: 'custom-swal',
            },
            width: '600px',
        });

        swalAberto.current = false;

        if (!accept) {
            agendarVerificacao();
            return;
        }

        // Marca a ciência: o próximo alerta só aparece após INTERVALO_ALERTA
        gravarUltimoAlerta(usuarioLogado?.id);
        agendarVerificacao(INTERVALO_ALERTA);

        const listaPostData = adiantamentosPendentes.map(item => ({
            IDADIANTAMENTO: item.IDADIANTAMENTO,
            IDUSUARIOAUTORIZACAO: usuarioLogado?.id
        }));

        try {
            // Envia uma pendência por vez (em fila), aguardando a resposta da anterior,
            // para evitar concorrência de gravação no banco
            const responses = [];
            for (const postData of listaPostData) {
                const response = await post('/adiantamento-pendencia', postData);
                responses.push(response);
            }

            await registrarLogAuditoria({
                idFuncionario: usuarioLogado?.id,
                pathFuncao: 'PROVISÃO FINANCEIRA/IDENTIFICAÇÃO DE PENDÊNCIA',
                dados: listaPostData
            });

            Swal.fire({
                position: 'center',
                icon: 'success',
                title: 'Ciência da pendência registrada com sucesso!',
                showConfirmButton: false,
                timer: 3000,
                customClass: {
                    container: 'custom-swal',
                },
            });

            return responses.map(response => response?.data);
        } catch (error) {
            const responsePost = await registrarLogAuditoria({
                idFuncionario: usuarioLogado?.id,
                pathFuncao: 'PROVISÃO FINANCEIRA/ERRO AO IDENTIFICAR PENDÊNCIA',
                dados: listaPostData
            });

            Swal.fire({
                position: 'center',
                icon: 'error',
                title: 'Ocorreu um erro ao identificar pendência. Por favor, tente novamente.',
                showConfirmButton: false,
                timer: 3000,
                customClass: {
                    container: 'custom-swal',
                },
            });
            console.error('Erro ao Identificar Pendência Adiantamento:', error);
            return responsePost?.data;
        }
    };

    
    useEffect(() => {
        exibirPendencias();
    }, [dataUpdatedAt]);

    useEffect(() => {
        montado.current = true;
        return () => {
            montado.current = false;
            clearTimeout(timerRef.current);
        };
    }, []);

    return {
        onPendencia,
        adiantamentosPendentes,
        refetchPendencias,
    };
};
