import { put, post, get } from "../../../../../api/funcRequest";
import Swal from "sweetalert2";
import { registrarLogAuditoria } from "../../../../../services/auditLog";
import { useEffect } from "react";
import { useQuery } from "react-query";
import { useState } from "react";
import { Departamentos, optionsReposicao, optionsNota, optionsTipoBeneficiario, optionsTipoDespesa, optionsFormaPagamento } from "../../../../../../parceiro.json";
import { mascaraCNPJ } from "../../../../../utils/mascaraCNPJ";
import { mascaraCPF } from "../../../../../utils/formatCPF";
import { mascaraTelefone } from "../../../../../utils/mascaraTelefone";

export const useAssinar = ({
    dadosDetalheAdiantamento,
    optionsModulos,
    usuarioLogado,
    handleClick,
    handleClose
}) => {
    const [departamento, setDepartamento] = useState('')
    const [dataSolicitacao, setDataSolicitacao] = useState('')
    const [razaoSocial, setRazaoSocial] = useState('')
    const [razaoSocialFaturamento, setRazaoSocialFaturamento] = useState('')
    const [cnpj, setCnpj] = useState('')
    const [possuiNota, setPossuiNota] = useState('')
    const [cnpjFaturado, setCNPJFaturado] = useState('')
    const [vrAdiantamento, setVrAdiantamento] = useState('')
    const [descricao, setDescricao] = useState('')
    const [notaFiscal, setNotaFiscal] = useState('')
    const [empresaSelecionada, setEmpresaSelecionada] = useState('')
    const [anexoOrcamento, setAnexoOrcamento] = useState('')
    const [anexoNotaFiscal, setAnexoNotaFiscal] = useState('')
    const [proposta, setProposta] = useState('')
    const [tipoBeneficiario, setTipoBeneficiario] = useState(optionsTipoBeneficiario[0])
    const [cpfBeneficiario, setCpfBeneficiario] = useState('')
    const [nomeBeneficiario, setNomeBeneficiario] = useState('')
    const [rgBeneficiario, setRgBeneficiario] = useState('')
    const [emailBeneficiario, setEmailBeneficiario] = useState('')
    const [cepBeneficiario, setCepBeneficiario] = useState('')
    const [enderecoBeneficiario, setEnderecoBeneficiario] = useState('')
    const [telefoneBeneficiario, setTelefoneBeneficiario] = useState('')
    const [dtNascimentoBeneficiario, setDtNascimentoBeneficiario] = useState('')
    const [tipoDespesa, setTipoDespesa] = useState('')
    const [nomeFavorecido, setNomeFavorecido] = useState('')
    const [formaPagamento, setFormaPagamento] = useState('')
    const [chavePix, setChavePix] = useState('')
    const [banco, setBanco] = useState('')
    const [agencia, setAgencia] = useState('')
    const [conta, setConta] = useState('')
    const [digitoConta, setDigitoConta] = useState('')
    const [unidadeNegocio, setUnidadeNegocio] = useState('')
    const [centroCusto, setCentroCusto] = useState('')
    const [dtPagamento, setDtPagamento] = useState('')

    const { data: optionsEmpresas = [], error: errorEmpresas, isLoading: isLoadingEmpresas, refetch: refetchEmpresas } = useQuery(
        ['empresas',],
        async () => {
            const response = await get(`/empresas`);

            return response.data;
        },
        { enabled: true, cacheTime: 60 * 60 * 1000, }
    );

    const { data: optionsBancos = [], error: errorBancos, isLoading: isLoadingBancos } = useQuery(
        'banco',
        async () => {
            const response = await get(`/banco`);
            return response.data;
        },
        { enabled: true, staleTime: 60 * 60 * 1000, cacheTime: 60 * 60 * 1000 }
    );
    const formatarDataInput = (data) => data ? String(data).substring(0, 10) : '';
    useEffect(() => {
        if (dadosDetalheAdiantamento.length && dadosDetalheAdiantamento.length > 0) {
            const detalhe = dadosDetalheAdiantamento[0]

            setDepartamento(detalhe?.DEPARTAMENTO || '')
            setDataSolicitacao(formatarDataInput(detalhe?.DATACRIACAO))
            const empresaEncontrada = optionsEmpresas.find(item => item.IDEMPRESA == detalhe?.IDEMPRESA)
            setEmpresaSelecionada(
                empresaEncontrada ? { value: empresaEncontrada.IDEMPRESA, label: empresaEncontrada.NOFANTASIA } : null
            )
            setCnpj(detalhe?.NUCNPJEMPRESA)
            setRazaoSocial(detalhe?.RAZAOSOCIALEMPRESA || detalhe?.NOFANTASIA || '')

            const tipoBeneficiarioEncontrado = optionsTipoBeneficiario.find(item => item.value == (detalhe?.TPBENEFICIARIO || 'PJ'))
            setTipoBeneficiario(tipoBeneficiarioEncontrado || optionsTipoBeneficiario[0])
            setCNPJFaturado(mascaraCNPJ(detalhe?.CNPJFATURAMENTO || ''))
            setRazaoSocialFaturamento(detalhe?.RAZAOSOCIALFATURAMENTO || '')
            setCpfBeneficiario(mascaraCPF(detalhe?.NUCPFBENEFICIARIO || ''))
            setNomeBeneficiario(detalhe?.NOBENEFICIARIO || '')
            setRgBeneficiario(detalhe?.NURGBENEFICIARIO || '')
            setEmailBeneficiario(detalhe?.EMAILBENEFICIARIO || '')
            setCepBeneficiario(String(detalhe?.NUCEPBENEFICIARIO || '').replace(/(\d{5})(\d)/, '$1-$2'))
            setEnderecoBeneficiario(detalhe?.ENDERECOBENEFICIARIO || '')
            setTelefoneBeneficiario(mascaraTelefone(detalhe?.TELEFONEBENEFICIARIO || ''))
            setDtNascimentoBeneficiario(formatarDataInput(detalhe?.DTNASCIMENTOBENEFICIARIO))

            const tipoDespesaEncontrado = optionsTipoDespesa.find(item => item.value == detalhe?.TPDESPESA)
            setTipoDespesa(tipoDespesaEncontrado || '')
            setNomeFavorecido(detalhe?.NOFAVORECIDO || detalhe?.RAZAOSOCIALFATURAMENTO || detalhe?.NOBENEFICIARIO || '')
            const formaPagamentoEncontrada = optionsFormaPagamento.find(item => item.value == detalhe?.FORMAPAGAMENTO)
            setFormaPagamento(formaPagamentoEncontrada || '')
            setChavePix(detalhe?.CHAVEPIX || '')
            const bancoEncontrado = optionsBancos.find(item => item.IDBANCO == detalhe?.IDBANCO)
            setBanco(bancoEncontrado ? { value: bancoEncontrado.IDBANCO, label: bancoEncontrado.DSBANCO } : '')
            setAgencia(detalhe?.NUAGENCIA || '')
            setConta(detalhe?.NUCONTA || '')
            setDigitoConta(detalhe?.NUDIGITOCONTA || '')

            setVrAdiantamento(detalhe?.VRSOLICITADO)
            setUnidadeNegocio(detalhe?.UNIDADENEGOCIO || '')
            setCentroCusto(detalhe?.CENTROCUSTO || '')
            setDescricao(detalhe?.DESCRICAO)
            setDtPagamento(formatarDataInput(detalhe?.DTPAGAMENTO))
            setPossuiNota({
                value: detalhe?.POSSUINOTAFISCAL,
                label: detalhe?.POSSUINOTAFISCAL == 'True' ? 'SIM' : 'NÃO'
            })
            setAnexoOrcamento(detalhe?.ANEXOORCAMENTO || '')
            setAnexoNotaFiscal(detalhe?.ANEXONOTAFISCAL || '')
            setProposta(detalhe?.DSJUSTIFICATIVA || '')
        }
    }, [
        dadosDetalheAdiantamento,
        optionsEmpresas,
        optionsBancos
    ])

    const onSubmit = async (data) => {
        if (optionsModulos[0]?.CRIAR == 'False') {
            Swal.fire({
                position: 'center',
                icon: 'error',
                html: `${usuarioLogado?.NOFUNCIONARIO} <br> Você não tem permissão para alterar uma solicitação de adiantamento.`,
                showConfirmButton: true,
                timer: 3000,
                customClass: {
                    container: 'custom-swal',
                },
            });
            return;
        }

        // Login antes do PUT: se autenticar, segue automaticamente para o PUT
        const { value: usuarioAutenticado } = await Swal.fire({
            title: 'Autorização',
            html: `
                <div>
                    <label class="form-label" for="matricula">Matrícula</label>
                    <input type="text" id="matricula" class="swal2-input" placeholder="Matrícula" oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                  
                    <label class="form-label" for="senha" style="margin-top: 1rem;">Senha</label>
                    <input type="password" id="senha" class="swal2-input" placeholder="Senha" autocomplete="new-password">
                </div>
            `,
            width: '25rem',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Entrar',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#3085d6',
            confirmButtonColor: '#7A59AD',
            customClass: {
                container: 'custom-swal',
            },
            didOpen: () => {
                const swalContainer = Swal.getPopup();
                document.getElementById('matricula')?.focus();
                swalContainer.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        Swal.clickConfirm();
                    }
                });
            },
            preConfirm: async () => {
                const usuario = document.getElementById('matricula').value;
                const senha = document.getElementById('senha').value;

                if (!usuario || !senha) {
                    Swal.showValidationMessage('Preencha usuário e senha.');
                    return false;
                }

                try {
                    const response = await post('/login', { usuario, senha });

                    if (response?.usuario?.token) {
                        return response.usuario;
                    }

                    Swal.showValidationMessage('Credenciais inválidas.');
                    return false;
                } catch (error) {
                    const msg = error?.response?.data?.error?.error
                        || error?.response?.data?.error
                        || error?.response?.data?.message
                        || 'Credenciais inválidas.';
                    Swal.showValidationMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
                    return false;
                }
            }
        });

        if (!usuarioAutenticado) {
            return;
        }

        const detalhe = dadosDetalheAdiantamento[0];

        const postData = {        
            IDADIANTAMENTO: detalhe?.IDADIANTAMENTO,
            STATUS: 'NOTA FISCAL ANEXADA',
            DEPARTAMENTO: detalhe?.DEPARTAMENTO,
            IDEMPRESA: detalhe?.IDEMPRESA,
            NUCNPJEMPRESA: detalhe?.NUCNPJEMPRESA,
            CNPJFATURAMENTO: detalhe?.CNPJFATURAMENTO,
            RAZAOSOCIALFATURAMENTO: detalhe?.RAZAOSOCIALFATURAMENTO,
            VRSOLICITADO: parseFloat(detalhe?.VRSOLICITADO),
            DESCRICAO: detalhe?.DESCRICAO,
            POSSUINOTAFISCAL: 'True',
            ANEXOORCAMENTO: detalhe?.ANEXOORCAMENTO,
            ANEXONOTAFISCAL: 'TERMO ASSINADO',
            DSJUSTIFICATIVA: detalhe?.DSJUSTIFICATIVA,
            IDUSUARIOALTERACAO: usuarioLogado?.id,
            RAZAOSOCIALEMPRESA: detalhe?.RAZAOSOCIALEMPRESA,
            TPBENEFICIARIO: detalhe?.TPBENEFICIARIO,
            NUCPFBENEFICIARIO: detalhe?.NUCPFBENEFICIARIO,
            NOBENEFICIARIO: detalhe?.NOBENEFICIARIO,
            NURGBENEFICIARIO: detalhe?.NURGBENEFICIARIO,
            EMAILBENEFICIARIO: detalhe?.EMAILBENEFICIARIO,
            NUCEPBENEFICIARIO: detalhe?.NUCEPBENEFICIARIO,
            ENDERECOBENEFICIARIO: detalhe?.ENDERECOBENEFICIARIO,
            TELEFONEBENEFICIARIO: detalhe?.TELEFONEBENEFICIARIO,
            DTNASCIMENTOBENEFICIARIO: detalhe?.DTNASCIMENTOBENEFICIARIO,
            TPDESPESA: detalhe?.TPDESPESA,
            NOFAVORECIDO: detalhe?.NOFAVORECIDO,
            FORMAPAGAMENTO: detalhe?.FORMAPAGAMENTO,
            CHAVEPIX: detalhe?.CHAVEPIX,
            IDBANCO: detalhe?.IDBANCO,
            NUAGENCIA: detalhe?.NUAGENCIA,
            NUCONTA: detalhe?.NUCONTA,
            NUDIGITOCONTA: detalhe?.NUDIGITOCONTA,
            UNIDADENEGOCIO: detalhe?.UNIDADENEGOCIO,
            CENTROCUSTO: detalhe?.CENTROCUSTO,
            DTPAGAMENTO: detalhe?.DTPAGAMENTO,
            STFIMSOLICITACAO: 'False',
            STATIVO: 'True',
        }

        try {

            const response = await put('/adiantamento-departamento/:id', postData)

            await registrarLogAuditoria({
                idFuncionario: usuarioLogado.id,
                pathFuncao: 'FINANCEIRO/ASSINAR ADIANTAMENTO SEM NOTA FISCAL',
                dados: postData
            });


            Swal.fire({
                position: 'center',
                icon: 'success',
                title: 'Solicitação de adiantamento alterada com sucesso!',
                showConfirmButton: false,
                timer: 3000,
                customClass: {
                    container: 'custom-swal',
                },
            })

            handleClick();
            handleClose();
            return response.data;

        } catch (error) {
            const responsePost = await registrarLogAuditoria({
                idFuncionario: usuarioLogado.id,
                pathFuncao: 'FINANCEIRO/ERRO AO ASSINAR ADIANTAMENTO SEM NOTA FISCAL',
                dados: postData
            });

            Swal.fire({
                position: 'center',
                icon: 'error',
                title: 'Ocorreu um erro ao alterar a solicitação. Por favor, tente novamente.',
                showConfirmButton: false,
                timer: 3000,
                customClass: {
                    container: 'custom-swal',
                },
            });
            console.error('Erro Editar Solicitação Adiantamento:', error);
            return responsePost?.data;
        }
    }



    return {
        departamento,
        setDepartamento,
        dataSolicitacao,
        setDataSolicitacao,
        razaoSocial,
        setRazaoSocial,
        cnpj,
        setCnpj,
        possuiNota,
        setPossuiNota,
        cnpjFaturado,
        setCNPJFaturado,
        vrAdiantamento,
        setVrAdiantamento,
        descricao,
        setDescricao,
        notaFiscal,
        setNotaFiscal,
        empresaSelecionada,
        setEmpresaSelecionada,
        razaoSocialFaturamento,
        setRazaoSocialFaturamento,
        anexoOrcamento,
        setAnexoOrcamento,
        anexoNotaFiscal,
        setAnexoNotaFiscal,
        proposta,
        setProposta,
        tipoBeneficiario,
        setTipoBeneficiario,
        cpfBeneficiario,
        setCpfBeneficiario,
        nomeBeneficiario,
        setNomeBeneficiario,
        rgBeneficiario,
        setRgBeneficiario,
        emailBeneficiario,
        setEmailBeneficiario,
        cepBeneficiario,
        setCepBeneficiario,
        enderecoBeneficiario,
        setEnderecoBeneficiario,
        telefoneBeneficiario,
        setTelefoneBeneficiario,
        dtNascimentoBeneficiario,
        setDtNascimentoBeneficiario,
        tipoDespesa,
        setTipoDespesa,
        nomeFavorecido,
        setNomeFavorecido,
        formaPagamento,
        setFormaPagamento,
        chavePix,
        setChavePix,
        banco,
        setBanco,
        agencia,
        setAgencia,
        conta,
        setConta,
        digitoConta,
        setDigitoConta,
        unidadeNegocio,
        setUnidadeNegocio,
        centroCusto,
        setCentroCusto,
        dtPagamento,
        setDtPagamento,
        onSubmit,
    }
}

