import { useEffect, useRef, useState } from "react";
import { get, post, put } from "../../../../../../../api/funcRequest";
import { useQuery } from "react-query";
import axios from "axios";
import { toFloat } from "../../../../../../../utils/toFloat";
import { optionsReposicao, optionsTipoCadastro } from "../../../../../../../../parceiro.json"
import Swal from "sweetalert2";


export const useIncluirProduto = ({ 
    usuarioLogado, 
    optionsModulos,
    dadosDetalhePedido,
    setDadosDetalhePedido,
    dadosDetalheGradePedido,
    dadosPedidosDetalhe,
    dadosVisualizarPedido,
    checkboxIntermediario,
    handleClickEditarPedido,
    handleClose
}) => {
    // Item que está sendo editado: retorno de /lista-detalhe-pedidos?idDetalhePedido=<id>
    // (equivale ao `lista_detalhepedidos.xsjs?id=` do legado). NÃO usar dadosDetalhePedido[0],
    // que é a lista de todos os itens do pedido.
    const itemEdicao = dadosDetalheGradePedido?.[0];
    const idTipoPedido = itemEdicao?.IDTIPOPEDIDO ?? dadosVisualizarPedido?.[0]?.IDTIPOPEDIDO;
    const idFornecedor = itemEdicao?.IDFORNECEDOR ?? dadosVisualizarPedido?.[0]?.IDFORNECEDOR;

    const [ipUsuario, setIpUsuario] = useState('');
    const [nomeMarca, setNomeMarca] = useState('')
    const [referenciaProduto, setReferenciaProduto] = useState('')
    const [produtoSelecionado, setProdutoSelecionado] = useState('')
    const [reposicaoSelecionado, setReposicaoSelecionado] = useState('')
    const [tipoCadastroSelecionado, setTipoCadastroSelecionado] = useState('')
    const [descricaoProduto, setDescricaoProduto] = useState('')
    const [vrCusto, setVrCusto] = useState('')
    const [vrVenda, setVrVenda] = useState('')
    const [quantidade, setQuantidade] = useState('')
    const [quantidadeCaixa, setQuantidadeCaixa] = useState('')
    const [referencia, setReferencia] = useState('')
    const [fabricanteSelecionado, setFabricanteSelecionado] = useState('')
    const [unidadeSelecionada, setUnidadeSelecionada] = useState('')
    const [corSelecionada, setCorSelecionada] = useState('')
    const [tipoTecidoSelecionado, setTipoTecidoSelecionado] = useState('')
    const [categoriaGradeSelecionada, setCategoriaGradeSelecionada] = useState('')
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('')
    const [estruturaSelecionada, setEstruturaSelecionada] = useState('')
    const [estiloSelecionado, setEstiloSelecionado] = useState('')
    const [localExposicaoSelecionado, setLocalExposicaoSelecionado] = useState('')
    const [ecommerceSelecionado, setEcommerceSelecionado] = useState('')
    const [redeSocialSelecionada, setRedeSocialSelecionada] = useState('')
    // Valores monetários/percentuais ficam como texto pt-BR ("1.234,56"), igual aos inputs do legado
    const [vrBruto, setVrBruto] = useState('')
    const [percIpi, setPercIpi] = useState('')
    const [percEncargos, setPercEncargos] = useState('')
    const [percDescontoI, setPercDescontoI] = useState('')
    const [percDescontoII, setPercDescontoII] = useState('')
    const [percDescontoIII, setPercDescontoIII] = useState('')
    const [vrLiquido, setVrLiquido] = useState('')
    const [vrSugerido, setVrSugerido] = useState('')
    const [vrSugerigoFixo, setVrSugerigoFixo] = useState('')
    const [vrTotal, setVrTotal] = useState('')
    const [observacao, setObservacao] = useState('')
    const [idResumoPedido, setIdResumoPedido] = useState('')
    const [stPedidoPorIntermediario, setStPedidoPorIntermediario] = useState('')
    const [cadastroSelecionado, setCadastroSelecionado] = useState('')
    const [obsFornecedor, setObsFornecedor] = useState('')
    const [quantidadePorTamanho, setQuantidadePorTamanho] = useState({});
    const [errosValidacao, setErrosValidacao] = useState([]);
    const [produtoDadosGrade, setProdutoDadosGrade] = useState([]);
    const [stReposicao, setStReposicao] = useState('False');
    const [stRascunho, setRascunho] = useState('False');
    const [tipoCadastro, setTipoCadastro] = useState('');
    const [tamanhoUnicoId, setTamanhoUnicoId] = useState(null);
    const [stTransformado, setStTransformado] = useState('False');
    const [tamanhosAtivosEdicao, setTamanhosAtivosEdicao] = useState(new Set());
    const [dadosPedidoAtual, setDadosPedidoAtual] = useState([])
    const [gradeDetalhes, setGradeDetalhes] = useState({});
    const [codBarras, setCodBarras] = useState('');
    const [idProduto, setIdProduto] = useState(null);

    const pendingTamanhoIdRef = useRef(null);


    // Legado: vincestilogrupo.xsjs?idEstGrupo=<IDGRUPOESTRUTURA>; recarrega ao trocar a estrutura
    const idGrupoEstrutura = estruturaSelecionada?.id ?? itemEdicao?.IDGRUPOESTRUTURA;
    const { data: dadosVinculoEstiloGrupo = [], error: errorVinculoEstiloGrupo, isLoading: isLoadingVinculoEstiloGrupo, refetch: refetchVinculoEstiloGrupo } = useQuery(
        ['vinculo-estilo-grupo', idGrupoEstrutura],
        async () => { const response = await get(`/vinculo-estilo-grupo?idVinculoEstilo=${idGrupoEstrutura}`); return response.data },
        { enabled: Boolean(idGrupoEstrutura) }
    );


    const { data: dadosCores = [], error: errorCores, isLoading: isLoadingCores, refetch: refetchCores } = useQuery(
        'listaCores',
        async () => { const response = await get(`/listaCores`); return response.data },
        { enabled: true }
    );
   

    const { data: dadosUnidadeMedida = [], error: errorUnidadeMedida, isLoading: isLoadingUnidadeMedida, refetch: refetchUnidadeMedida } = useQuery(
        'unidadeMedida',
        async () => { const response = await get(`/unidadeMedida`); return response.data},
        { enabled: true }
    );

    const { data: dadosTipoTecidos  = [], error: errorTipoTecidos, isLoading: isLoadingTipoTecidos, refetch: refetchTipoTecidos } = useQuery(
        'tipoTecidos',
        async () => { const response = await get(`/tipoTecidos`);  return response.data },  
        { enabled: true }
    );

    // Legado #prodcategorias: categorias.xsjs?idtipopedido=<tipoPedido>
    const { data: dadosCategoriaPedidos  = [], error: errorCategoriaPedidos, isLoading: isLoadingCategoriaPedidos, refetch: refetchCategoriaPedidos } = useQuery(
        ['categoriasProdutos', idTipoPedido],
        async () => { const response = await get(`/categoriasProdutos?idTipoPedido=${idTipoPedido}`); return response.data},
        { enabled: Boolean(idTipoPedido) }
    );
    const dadosCategoriasProdutos = dadosCategoriaPedidos;

    // Legado #categoriaprod (categoria da grade): categoriapedido.xsjs?idtipopedido=<tipoPedido>
    const { data: dadosCategoriaPedidoGrade  = [], error: errorCategoriaPedidoGrade, isLoading: isLoadingCategoriaPedidoGrade, refetch: refetchCategoriaPedidoGrade } = useQuery(
        ['categoria-pedido', idTipoPedido],
        async () => { const response = await get(`/categoria-pedido?idCategoriaPedido=${idTipoPedido}`); return response.data},
        { enabled: Boolean(idTipoPedido), staleTime: 60 * 60 * 1000, cacheTime: 5 * 60 * 1000 }
    );

    const { data: dadosSubGrupoProduto  = [], error: errorSubGrupoProduto, isLoading: isLoadingSubGrupoProduto, refetch: refetchSubGrupoProduto } = useQuery(
        'subgrupo-produto',
        async () => { const response = await get(`/subgrupo-produto`);  return response.data},
        { enabled: true }
    );

    const { data: dadosFabricantePedido  = [], error: errorFabricantePedido, isLoading: isLoadingFabricantePedido, refetch: refetchFabricantePedido } = useQuery(
        ['vincularFabricanteFornecedor', idFornecedor],
        async () => { const response = await get(`/vincularFabricanteFornecedor?idFornecedorPedido=${idFornecedor}`);  return response.data},
        { enabled: Boolean(idFornecedor) }
    );
    const { data: dadosLocalExposicao  = [], error: errorLocalExposicao, isLoading: isLoadingLocalExposicao, refetch: refetchLocalExposicao } = useQuery(
        'localExposicao',
        async () => { const response = await get(`/localExposicao`);  return response.data},
        { enabled: true }
    );
    // Legado: vinctamcat.xsjs?idCatPeid=<IDCATEGORIAPEDIDO> (categoria da grade)
    const { data: dadosGrade  = [], error: errorGrade, isLoading: isLoadingGrade, refetch: refetchGrade } = useQuery(
        ['vinculo-tamanho-categoria', categoriaGradeSelecionada?.value],
        async () => {
            const response = await get(`/vinculo-tamanho-categoria?idCategoriaPedido=${categoriaGradeSelecionada?.value}`);

            return response.data
        },
        { enabled: Boolean(categoriaGradeSelecionada?.value) }
    );

    // Legado: grade vem aninhada no item (DETALHEPEDIDOGRADE); fallback para /lista-detalhe-pedidos-grade
    const dadosPedidoGrade = itemEdicao?.DETALHEPEDIDOGRADE ?? dadosPedidosDetalhe ?? [];

    const { data: dadosProdutosPedidos  = [], error: errorProdutosPedidos, isLoading: isLoadingProdutosPedidos, refetch: refetchProdutosPedidos } = useQuery(
        'produtos-pedido',
        async () => { const response = await get(`/produtos-pedido?referenciaProduto=${referenciaProduto}&fornecedorPedido=`);  return response.data},
        { enabled: referenciaProduto.length > 4 }
    );

    const getIPUsuario = async () => {
        let usuarioIP = null;

        try {
        const { data: ipWhoisData } = await axios.get("https://ifconfig.me/ip");
        usuarioIP = ipWhoisData?.ip;
        } catch (error) {
        console.error("Erro ao buscar IP via ifconfig.me:", error);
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


    const formatarNumero = (valor, decimais = 2) => {
        if (valor === '' || valor === null || valor === undefined) return '';
        const numero = parseFloat(valor);
        if (isNaN(numero)) return '';
        return numero.toLocaleString('pt-BR', {
            style: 'decimal',
            minimumFractionDigits: decimais,
            maximumFractionDigits: decimais
        });
    };

    // Converte texto pt-BR ("1.234,56") ou número JS (12.5) para número
    const converterParaNumero = (valor) => {
        if (valor === null || valor === undefined || valor === '') return 0;
        if (typeof valor === 'number') return isNaN(valor) ? 0 : valor;

        const valorLimpo = valor.toString().replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
        const numero = parseFloat(valorLimpo);
        return isNaN(numero) ? 0 : numero;
    };

    // legado: mascaraValor(parseFloat(x).toFixed(2))
    const numeroParaTexto = (valor) => formatarNumero(toFloat(valor)) || '0,00';

    // Equivalente ao atualiza_valor_QtdUnit() do legado
    const atualiza_valor_QtdUnit = (overrides = {}) => {
        const vrUnitBruto = converterParaNumero(overrides.vrBruto ?? vrBruto);
        const qtdProdPedido = converterParaNumero(overrides.quantidade ?? quantidade);
        const vrSugFixo = converterParaNumero(overrides.vrSugerigoFixo ?? vrSugerigoFixo);

        const desc01 = converterParaNumero(overrides.percDescontoI ?? percDescontoI);
        const desc02 = converterParaNumero(overrides.percDescontoII ?? percDescontoII);
        const desc03 = converterParaNumero(overrides.percDescontoIII ?? percDescontoIII);

        const desconto1 = vrUnitBruto - (vrUnitBruto * (desc01 / 100));
        const desconto2 = desconto1 - (desconto1 * (desc02 / 100));
        let desconto3 = desconto2 - (desconto2 * (desc03 / 100));

        // IPI e Encargos: percentual sobre o valor BRUTO, somados ao líquido
        const vrPercIpi = converterParaNumero(overrides.percIpi ?? percIpi);
        const vrPercEncargos = converterParaNumero(overrides.percEncargos ?? percEncargos);
        desconto3 = desconto3 + ((vrUnitBruto * vrPercIpi) / 100) + ((vrUnitBruto * vrPercEncargos) / 100);

        setVrLiquido(formatarNumero(desconto3));
        setVrTotal(formatarNumero(desconto3 * qtdProdPedido));

        if (vrSugFixo === 0) {
            setVrSugerido(formatarNumero(desconto3 * 2.5));
        } else {
            setVrSugerido(formatarNumero(vrSugFixo));
        }
    };

    
    // Equivalente ao retornoEditarItemPedido() do legado (functionPrincipalCompras.js)
    useEffect(() => {
        const dados = itemEdicao;
        if (!dados) return;

        const stItemReposicao = dados?.STREPOSICAO || 'False';
        const stItemTransformado = dados?.STTRANSFORMADO || 'False';

        setNomeMarca(
            dados?.IDGRUPOEMPRESARIAL == 1 ? 'TO - TESOURA DE OURO' :
            dados?.IDGRUPOEMPRESARIAL == 2 ? 'MG - MAGAZINE' :
            dados?.IDGRUPOEMPRESARIAL == 3 ? 'YO - YORUS' :
            'FC - FREE CENTER'
        )
        setReposicaoSelecionado({
            value: stItemReposicao,
            label: stItemReposicao == 'True' ? 'SIM' : 'NÃO'
        })
        setCadastroSelecionado({
            value: stItemReposicao,
            label: stItemReposicao == 'True' ? 'POR REFERÊNCIA' : 'NORMAL'
        })
        setStReposicao(stItemReposicao)
        setStTransformado(stItemTransformado)

        setIdResumoPedido(dados?.IDPEDIDO)
        setCodBarras(dados?.NUCODBARRAS || '')
        setIdProduto(dados?.IDPRODUTO || '')

        setDescricaoProduto(dados?.DSPRODUTO)
        setReferencia(dados?.NUREF)
        setVrCusto(numeroParaTexto(dados?.VRCUSTOPRODATUAL))
        setVrVenda(numeroParaTexto(dados?.VRVENDAPRODATUAL))
        setQuantidade(String(toFloat(dados?.QTDTOTAL)))
        setQuantidadeCaixa(String(toFloat(dados?.NUCAIXA)))
        setVrBruto(numeroParaTexto(dados?.VRUNITBRUTODETALHEPEDIDO))
        setPercIpi(numeroParaTexto(dados?.PCIPI))
        setPercEncargos(numeroParaTexto(dados?.PCENCARGOS))
        setPercDescontoI(numeroParaTexto(dados?.DESC01))
        setPercDescontoII(numeroParaTexto(dados?.DESC02))
        setPercDescontoIII(numeroParaTexto(dados?.DESC03))
        setVrLiquido(numeroParaTexto(dados?.VRUNITLIQDETALHEPEDIDO))
        setVrSugerido(numeroParaTexto(dados?.VRVENDADETALHEPEDIDO))
        // legado: $('#vrunitsugfixo').val(vrVendaProdPedido) — evita que o recálculo sobrescreva com 2,5x
        setVrSugerigoFixo(numeroParaTexto(dados?.VRVENDADETALHEPEDIDO))
        setVrTotal(numeroParaTexto(dados?.VRTOTALDETALHEPEDIDO))
        setObservacao(dados?.OBSPRODUTO)

        setFabricanteSelecionado({value: dados?.IDFABRICANTE, label: `${dados?.IDFABRICANTE} - ${dados?.DSFABRICANTE}`})
        setUnidadeSelecionada({value: dados?.IDUNIDADEMEDIDA, label: dados?.DSSIGLA})
        setCorSelecionada({value: dados?.IDCOR, label: dados?.DSCOR})
        setTipoTecidoSelecionado({value: dados?.IDTIPOTECIDO, label: dados?.DSTIPOTECIDO})
        // #categoriaprod do legado = IDCATEGORIAPEDIDO (define os tamanhos da grade)
        setCategoriaGradeSelecionada({
            value: dados?.IDCATEGORIAPEDIDO,
            label: `${dados?.TIPOPEDIDO ?? dados?.TPCATEGORIAPRODPEDIDO} - ${dados?.DSCATEGORIAPEDIDO}`
        })
        // #estruturaprod do legado = IDGRUPOESTRUTURA:IDSUBGRUPOESTRUTURA
        setEstruturaSelecionada({value: dados?.IDSUBGRUPOESTRUTURA, id: dados?.IDGRUPOESTRUTURA, label: dados?.DSSUBGRUPOESTRUTURA})
        setEstiloSelecionado({value: dados?.IDESTILO, label: `${dados?.IDESTILO} - ${dados?.DSESTILO}`})
        // #prodcategorias do legado = CATEGORIAPROD (IDCATEGORIAS)
        setCategoriaSelecionada({value: dados?.CATEGORIAPROD, label: `${dados?.CATEGORIAPROD} - ${dados?.DSCATEGORIAPROD} - ${dados?.TPCATEGORIAPROD}`})
        setLocalExposicaoSelecionado({value: dados?.IDLOCALEXPOSICAO, label: dados?.DSLOCALEXPOSICAO})
        setEcommerceSelecionado({value: dados?.STECOMMERCE, label: dados?.STECOMMERCE == 'True' ? 'SIM' : 'NÃO'})
        setRedeSocialSelecionada({value: dados?.STREDESOCIAL, label: dados?.STREDESOCIAL == 'True' ? 'SIM' : 'NÃO'})

        setStPedidoPorIntermediario(dados?.STPEDIDOPORINTEMEDIARIO)
        setObsFornecedor(dados?.OBSPEDIDO)
        setRascunho(dados?.STRASCUNHO)
    }, [itemEdicao]);


      const handleChangeQuantidade = (idTamanho, valor) => {
        // legado: inputs com registro de grade recebem onchange="formataValorGrade(this, stTransformado)"
        const condicao = gradeDetalhes[String(idTamanho)] !== undefined ? stTransformado : 'False';
        const valorFormatado = formataValorGrade(valor, condicao);

        setQuantidadePorTamanho(prevState => ({
            ...prevState,
            [idTamanho]: valorFormatado
        }));

        if (errosValidacao.length > 0) {
            setErrosValidacao([]);
        }
    };

    const calcularDistribuicao = () => {
        const qtdprodpedido = Number(quantidade);
        const inputsComValor = Object.entries(quantidadePorTamanho).filter(([id, valor]) => Number(valor || 0) > 0);

        if (inputsComValor.length === 0 || qtdprodpedido === 0) return {};

        let totalindice = 0;
        for (let [id, valor] of inputsComValor) {
            totalindice += parseFloat(valor);
        }

        const distribuicao = {};
        for (let [id, valor] of inputsComValor) {
            const qtdgradetotal = (qtdprodpedido / totalindice) * parseFloat(valor);
            distribuicao[id] = qtdgradetotal;
        }
        
        return distribuicao;
    };

    useEffect(() => {
        if (dadosGrade?.length) {
            setQuantidadePorTamanho(prev => {
                // se já há valores (vieram de preencherGradeEdicao), não reseta
                const jaTemValores = Object.values(prev).some(v => Number(v) > 0);
                if (jaTemValores) return prev;

                const valoresIniciais = {};
                dadosGrade.forEach(item => {
                    const stDiversos = item.DSTAMANHO?.toUpperCase() === 'DIVERSOS' ||
                        item.DSTAMANHO?.toUpperCase() === 'U-DIVERSOS';
                    valoresIniciais[item.IDTAMANHO] = stDiversos ? 1 : 0;
                });
                return valoresIniciais;
            });
        }
    }, [dadosGrade]);


   
    const preencherGradeEdicao = (gradeamentoItem) => {
        const detalhes = {};
        const quantidades = {};
        const ativos = new Set();

        gradeamentoItem.forEach(({ IDTAMANHO, IDDETALHEPEDIDOGRADE, INDICETAMANHO, STATIVO }) => {
            detalhes[String(IDTAMANHO)] = Number(IDDETALHEPEDIDOGRADE) || null;
            // espelha exatamente o que o jQuery faz: só preenche (e libera, na reposição) os STATIVO == 'True'
            if (STATIVO === 'True') {
                quantidades[String(IDTAMANHO)] = Number(INDICETAMANHO) || 0;
                ativos.add(String(IDTAMANHO));
            }
        });

        setGradeDetalhes(detalhes);
        setQuantidadePorTamanho(quantidades);
        setTamanhosAtivosEdicao(ativos);
    };

    useEffect(() => {
        if (dadosPedidoGrade?.length) {
            preencherGradeEdicao(dadosPedidoGrade);
        }
    }, [dadosPedidoGrade]);

    const formataValorGrade = (valor, condicao = 'False') => {
        let vrInput = Number(String(valor ?? '').replace(/[^0-9]/g, '')) || 0;

        if (condicao === 'True') {
            vrInput = Number(vrInput) || 1;
        }
        return vrInput;
    };

    const validarGradeamento = () => {
        const qtdprodpedido = Number(quantidade || 0);
        let totalindice = 0;
        const erros = [];
        let acumuladorInputsError = '';

        const inputsComValor = Object.entries(quantidadePorTamanho)
            .filter(([, valor]) => Number(valor || 0) > 0);

        if (inputsComValor.length) {
            if (stReposicao !== 'False' && inputsComValor.length > 1) {
                erros.push('Este produto é de reposição e por isso não pode ser gradeado com mais de um tamanho.');
            } else {
                for (const [, valor] of inputsComValor) {
                    totalindice += Number(valor);
                }

                if (totalindice <= 0) {
                    erros.push('O Gradeamento de Tamanhos Não Pode Estar Zerado.');
                } else {
                    for (const [id, valor] of inputsComValor) {
                        const item = dadosGrade.find(g => String(g.IDTAMANHO) === String(id));
                        const labelInput = item?.DSTAMANHO || '';
                        const qtdgradetotal = (qtdprodpedido / totalindice) * Number(valor);

                        if (!Number.isInteger(qtdgradetotal)) {
                            acumuladorInputsError += `( Tamanho: ${labelInput} , Quantidade: ${qtdgradetotal.toFixed(2)} ), `;
                        }
                    }

                    if (acumuladorInputsError) {
                        erros.push(`Os valores digitados no Gradeamento de Tamanhos não geram quantidades exatas para cada TAMANHO: ${acumuladorInputsError}`);
                    }
                }
            }
        } else {
            erros.push('O Gradeamento de Tamanhos Não Pode Estar Zerado.');
        }

        setErrosValidacao(erros);
        return erros.length === 0;
    };
    
    const montarPayloadGrade = () => {
        const qtdprodpedido = Number(quantidade || 0);
        const grade = [];

        const inputsComValor = Object.entries(quantidadePorTamanho)
            .filter(([, valor]) => Number(valor || 0) > 0);

        const totalindice = inputsComValor.reduce((acc, [, valor]) => acc + Number(valor), 0);
        if (!inputsComValor.length || totalindice <= 0 || qtdprodpedido <= 0) return [];

        for (const [id, valor] of inputsComValor) {
            const qtdgradetotal = (qtdprodpedido / totalindice) * Number(valor);

            grade.push({
                IDDETALHEPEDIDOGRADE: gradeDetalhes[id] ?? null, 
                IDTAMANHO: parseInt(id, 10),
                INDICETAMANHO: parseInt(valor, 10),
                QTD: Number(qtdgradetotal)
            });
        }

        return grade;
    };

    const isDiversos = (nome = '') => {
        const t = String(nome).toUpperCase();
        return t === 'DIVERSOS' || t === 'U-DIVERSOS';
    };

    const getInputStateGrade = ({ item, valorAtual }) => {
        const id = String(item.IDTAMANHO);
        const diversos = isDiversos(item.DSTAMANHO);


        if (diversos) {
            return { disabled: true, readOnly: true };
        }

   
        if (tamanhoUnicoId) {
            const isSelecionado = String(tamanhoUnicoId) === id;
            return { disabled: !isSelecionado, readOnly: !isSelecionado };
        }

    
        // legado: na reposição todos os tamanhos ficam bloqueados, exceto os STATIVO == 'True'.
        // Item transformado não bloqueia a grade (só impede zerar via formataValorGrade).
        if (stReposicao === 'True') {
            const ativo = tamanhosAtivosEdicao?.has(id);
            return { disabled: !ativo, readOnly: !ativo };
        }

        return { disabled: false, readOnly: false };
    };
   
    const validarCamposObrigatorios = () => {
        const vazio = (v) => v === null || v === undefined || String(v).trim() === '';
        const selectVazio = (opt) => !opt || vazio(opt?.value);

        const campos = [
            ['Pedido para a Marca', vazio(nomeMarca)],
            ['Descrição Produto', vazio(descricaoProduto)],
            ['Quantidade', converterParaNumero(quantidade) <= 0],
            ['Referência', vazio(referencia)],
            ['Fabricante', selectVazio(fabricanteSelecionado)],
            ['Unidade', selectVazio(unidadeSelecionada)],
            ['Cor', selectVazio(corSelecionada)],
            ['Tipo de Material', selectVazio(tipoTecidoSelecionado)],
            ['Categoria Grade', selectVazio(categoriaGradeSelecionada)],
            ['Estrutura', selectVazio(estruturaSelecionada)],
            ['Estilo', selectVazio(estiloSelecionado)],
            ['Categorias', selectVazio(categoriaSelecionada)],
            ['Local Exposição', selectVazio(localExposicaoSelecionado)],
            ['E-commerce', selectVazio(ecommerceSelecionado)],
            ['Rede Social', selectVazio(redeSocialSelecionada)],
            ['VR Bruto', vazio(vrBruto)],
            ['VR Líquido', vazio(vrLiquido)],
            ['VR Sugerido', vazio(vrSugerido)],
            ['VR Total', vazio(vrTotal)],
        ];

        return campos.filter(([, invalido]) => invalido).map(([label]) => label);
    };

 
    const onSubmit = async () => {
        const camposInvalidos = validarCamposObrigatorios();
        if (camposInvalidos.length) {
            await Swal.fire({
                title: 'Preencha os campos:',
                text: camposInvalidos.join(', '),
                icon: 'warning',
                customClass: { container: 'custom-swal' },
            });
            return;
        }

        if (!validarGradeamento()) {
            await Swal.fire({
                title: 'Erro no gradeamento de tamanhos!',
                text: 'Verifique as mensagens do gradeamento de tamanhos.',
                icon: 'warning',
                customClass: { container: 'custom-swal' },
            });
            return;
        }

        if (stReposicao == 'False') {
            const corOriginal = dadosCores.find(c => String(c.ID_COR) === String(corSelecionada?.value));
            const corBloqueada = String(corOriginal?.STBLOQUEADOPARACADASTROPRODUTONOVO) === 'True'
                || ['NENHUM', 'NENHUMA'].includes((corOriginal?.DS_COR || '').trim().toUpperCase());
            if (corBloqueada) {
                Swal.fire({
                    title: 'Atenção!',
                    text: 'A Cor selecionada está bloqueada para cadastro em novos produtos!',
                    icon: 'warning',
                    customClass: {
                        container: 'custom-swal',   
                    },
                });
                return;
            }

            const materialOriginal = dadosTipoTecidos.find(t => String(t.IDTPTECIDO) === String(tipoTecidoSelecionado?.value));
            const materialBloqueado = String(materialOriginal?.STBLOQUEADOPARACADASTROPRODUTONOVO) === 'True'
                || ['NENHUM', 'NENHUMA'].includes((materialOriginal?.DSTIPOTECIDO || '').trim().toUpperCase());
            if (materialBloqueado) {
                Swal.fire({
                    title: 'Atenção!',
                    text: 'O Tipo de Material está bloqueado para cadastro em novos produtos!',
                    icon: 'warning',
                    customClass: {
                        container: 'custom-swal',   
                    },
                });
                return;
            }
        }

        // Na edição o legado NÃO valida duplicidade de produto/descrição (o próprio item já existe no pedido)

        const confirmacao = await Swal.fire({
            title: 'Certeza que deseja Editar os dados?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sim',
            cancelButtonText: 'Não',
            customClass: { container: 'custom-swal' },
        });
        if (!confirmacao.isConfirmed) return;

        const grade = montarPayloadGrade();

        // legado: VRIPI / VRENCARGOS = percentual aplicado sobre o valor bruto
        const vrUnitBrutoNum = converterParaNumero(vrBruto);
        const vrPercIpiNum = converterParaNumero(percIpi);
        const vrPercEncargosNum = converterParaNumero(percEncargos);

        const data = {
            idDetPedido: parseInt(itemEdicao?.IDDETPEDIDO),
            IDCOR: parseInt(corSelecionada?.value),
            IDSUBGRUPOESTRUTURA: parseInt(estruturaSelecionada?.value),
            IDCATEGORIAPEDIDO: parseInt(categoriaGradeSelecionada?.value),
            IDTIPOTECIDO: parseInt(tipoTecidoSelecionado?.value),
            IDESTILO: parseInt(estiloSelecionado?.value),
            IDFABRICANTE: parseInt(fabricanteSelecionado?.value),
            IDLOCALEXPOSICAO: parseInt(localExposicaoSelecionado?.value),
            NUREF: referencia,
            DSPRODUTO: descricaoProduto,
            QTDTOTAL: parseInt(converterParaNumero(quantidade)),
            NUCAIXA: parseInt(converterParaNumero(quantidadeCaixa)),
            UND: parseInt(unidadeSelecionada?.value),
            VRUNITBRUTO: vrUnitBrutoNum,
            VRPERCIPI: vrPercIpiNum,
            VRIPI: (vrUnitBrutoNum * vrPercIpiNum) / 100,
            VRPERCENCARGOS: vrPercEncargosNum,
            VRENCARGOS: (vrUnitBrutoNum * vrPercEncargosNum) / 100,
            DESC01: converterParaNumero(percDescontoI),
            DESC02: converterParaNumero(percDescontoII),
            DESC03: converterParaNumero(percDescontoIII),
            VRUNITLIQUIDO: converterParaNumero(vrLiquido),
            VRVENDA: converterParaNumero(vrSugerido),
            VRTOTAL: converterParaNumero(vrTotal),
            STECOMMERCE: ecommerceSelecionado?.value,
            STREDESOCIAL: redeSocialSelecionada?.value,
            VRCUSTOPRODATUAL: converterParaNumero(vrCusto),
            VRVENDAPRODATUAL: converterParaNumero(vrVenda),
            OBSPRODUTO: observacao || '',
            IDCATEGORIAS: parseInt(categoriaSelecionada?.value),
            STREPOSICAO: stReposicao,
            NUCODBARRAS: codBarras ? String(codBarras) : '',
            IDPRODUTO: idProduto ? String(idProduto) : '',
            IDRESPATUALIZACAO: parseInt(usuarioLogado?.id),
            GRADE: grade,
            STPEDIDOPORINTEMEDIARIO: (checkboxIntermediario?.checked ?? checkboxIntermediario === true) ? 'True' : 'False',
        }
        try {
         
            const response = await put(`/detalhe-pedido/:id`, data); 
      
            const responsePut = await put(`/lista-pedidos/:id?IDRESUMOPEDIDO=${idResumoPedido}`);
            const textDados = JSON.stringify(data);
            const ipUsuario = await getIPUsuario();
            const textoFuncao = `COMPRAS/ALTERAR PRODUTO PEDIDO`;
            const postData = {
                IDFUNCIONARIO: String(usuarioLogado.id),
                PATHFUNCAO: textoFuncao,
                DADOS: textDados,
                IP: ipUsuario || 'Indisponível'
            };

            await post('/log-web', postData);

            await Swal.fire({
                icon: 'success',
                title: `Item Editado no Pedido: ${idResumoPedido} com Sucesso!`,
                showConfirmButton: false,
                timer: 3000,
                customClass: {
                    container: 'custom-swal',
                },
            });

            const responseUltimoPedido = await get(`/lista-detalhe-pedidos?idPedido=${idResumoPedido}&somenteGradeAtiva=True`);
            setDadosPedidoAtual(responseUltimoPedido.data);
            setDadosDetalhePedido(responseUltimoPedido.data);

            // legado: $('#addprodutospedido').modal('hide')
            handleClose?.();
            return response.data;
        } catch (error) {
            
            const textDados = JSON.stringify(data);
            const ipUsuario = await getIPUsuario();
            const textoFuncao = `COMPRAS / ERRO AO ALTERAR PRODUTO NO PEDIDO `;
            const postData = {
                IDFUNCIONARIO: String(usuarioLogado.id),
                PATHFUNCAO: textoFuncao,
                DADOS: textDados,
                IP: ipUsuario || 'Indisponível'
            };

            const responsePost = await post('/log-web', postData);
            Swal.fire({
                icon: 'error',
                title: 'Erro',
                text: 'Erro ao tentar editar os dados!',
                customClass: {
                    container: 'custom-swal',   
                },
            });

            return responsePost.data;
        }
    }

      return {
        nomeMarca,
        setNomeMarca,
        referenciaProduto,
        setReferenciaProduto,
        produtoSelecionado,
        setProdutoSelecionado,
        reposicaoSelecionado,
        setReposicaoSelecionado,
        tipoCadastroSelecionado,
        setTipoCadastroSelecionado,
        descricaoProduto,
        setDescricaoProduto,
        vrCusto,
        setVrCusto,
        vrVenda,
        setVrVenda,
        quantidade,
        setQuantidade,
        quantidadeCaixa,
        setQuantidadeCaixa,
        referencia,
        setReferencia,
        fabricanteSelecionado,
        setFabricanteSelecionado,
        unidadeSelecionada,
        setUnidadeSelecionada,
        corSelecionada,
        setCorSelecionada,
        tipoTecidoSelecionado,
        setTipoTecidoSelecionado,
        categoriaGradeSelecionada,
        setCategoriaGradeSelecionada,
        categoriaSelecionada,
        setCategoriaSelecionada,
        estruturaSelecionada,
        setEstruturaSelecionada,
        estiloSelecionado,
        setEstiloSelecionado,
        localExposicaoSelecionado,
        setLocalExposicaoSelecionado,
        ecommerceSelecionado,
        setEcommerceSelecionado,
        redeSocialSelecionada,
        setRedeSocialSelecionada,
        vrBruto,
        setVrBruto,
        percIpi,
        setPercIpi,
        percEncargos,
        setPercEncargos,
        percDescontoI,
        setPercDescontoI,
        percDescontoII,
        setPercDescontoII,
        percDescontoIII,
        setPercDescontoIII,
        vrLiquido,
        setVrLiquido,
        vrSugerido,
        setVrSugerido,
        vrTotal,
        setVrTotal,
        observacao,
        setObservacao,
        dadosCores,
        dadosUnidadeMedida,
        dadosTipoTecidos,
        dadosCategoriaPedidos,
        dadosCategoriaPedidoGrade,
        dadosCategoriasProdutos,
        dadosSubGrupoProduto,
        dadosFabricantePedido,
        dadosLocalExposicao,
        dadosGrade,
        dadosProdutosPedidos,
        dadosVinculoEstiloGrupo,
        optionsTipoCadastro,
        optionsReposicao,
        atualiza_valor_QtdUnit,
        vrSugerigoFixo,
        setVrSugerigoFixo,
        formatarNumero,
        converterParaNumero,
        validarGradeamento,
        montarPayloadGrade,
        handleChangeQuantidade,
        calcularDistribuicao,
        errosValidacao,
        setErrosValidacao,
        quantidadePorTamanho,
        setQuantidadePorTamanho,
        produtoDadosGrade,
        setProdutoDadosGrade,
        stReposicao,
        setStReposicao,
        isDiversos,
        getInputStateGrade,
        tamanhosAtivosEdicao,
        setTamanhosAtivosEdicao,
        tamanhoUnicoId,
        setTamanhoUnicoId,
        stTransformado,
        setStTransformado,
        // legado: reposição bloqueia descrição/ref/selects; transformado bloqueia tudo exceto ref, qtd, caixa, bruto, descontos, líquido e grade
        bloquearCamposReposicao: stReposicao === 'True',
        bloquearCamposTransformado: stTransformado === 'True',
        gradeDetalhes,
        preencherGradeEdicao,
        onSubmit,
    }

}