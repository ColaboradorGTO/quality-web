// Hook único do modal de item do pedido (incluir e editar).
// Substitui os 4 hooks "useIncluirProduto" que existiam (Novo Pedido, Editar/Incluir, Editar/Editar e Visualizar).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery, useQueryClient } from "react-query";
import Swal from "sweetalert2";
import { animacaoCarregamento, fecharAnimacaoCarregamento, foiCancelado } from "../../../../utils/animationCarregamento";
import { optionsReposicao } from "../../../../../parceiro.json";
import {
  MODO_ITEM,
  apenasDigitos,
  calcularValoresItem,
  estadoGradeEdicao,
  gradeInicial,
  mascararValor,
  montarGrade,
  montarPayloadEdicao,
  montarPayloadInclusao,
  normalizarIndiceGrade,
  numeroParaTexto,
  regrasBloqueioItem,
  totalIndicesGrade,
  valoresIniciaisCriacao,
  valoresIniciaisEdicao
} from "./itemPedidoUtils";
import { criarItemPedidoSchema } from "./itemPedidoSchema";
import {
  opcoesCategoriaGrade,
  opcoesCategoriaProduto,
  opcoesCor,
  opcoesEstilo,
  opcoesEstrutura,
  opcoesFabricante,
  opcoesLocalExposicao,
  opcoesMaterial,
  opcoesUnidade
} from "./itemPedidoOptions";
import {
  buscarCategoriasGrade,
  buscarCategoriasProduto,
  buscarCores,
  buscarEstilosDoGrupo,
  buscarEstruturas,
  buscarFabricantesDoFornecedor,
  buscarItemParaEdicao,
  buscarItensDoPedido,
  buscarLocaisExposicao,
  buscarProdutosCadastrados,
  buscarTamanhosDaCategoria,
  buscarTiposTecido,
  buscarUnidadesMedida,
  editarItem,
  existeItemNoPedido,
  existeProdutoComMesmaDescricao,
  incluirItem,
  recalcularTotaisPedido,
  registrarLogItem
} from "./itemPedidoService";

const UMA_HORA = 60 * 60 * 1000;
const MINIMO_PESQUISA_PRODUTO = 5;

const listaDeApoio = { staleTime: UMA_HORA, refetchOnWindowFocus: false };

// Referência estável: um `= []` inline cria array novo a cada render e dispararia os useEffect em loop
const VAZIO = [];

// Mostra o progresso das páginas; ESC cancela e mantém o que já foi carregado
const carregarProdutosComAnimacao = async (termo) => {
  const controller = new AbortController();

  try {
    animacaoCarregamento('Carregando dados...', true, true, () => controller.abort());

    return await buscarProdutosCadastrados(termo, {
      signal: controller.signal,
      cancelado: foiCancelado,
      aoPagina: (atual, total) => animacaoCarregamento(`Página ${atual} de ${total}`, true, true)
    });
  } finally {
    fecharAnimacaoCarregamento();
  }
};

const avisar = (title, text) =>
  Swal.fire({ title, text, icon: 'warning', customClass: { container: 'custom-swal' } });

const mensagemDaApi = (error) => {
  const detalhes = error?.response?.data?.errors;

  return Array.isArray(detalhes) && detalhes.length
    ? detalhes.map(d => d.message).join('\n')
    : undefined;
};

/**
 * @param {object}  p
 * @param {'CREATE'|'EDIT'} p.modo
 * @param {boolean} p.show               modal aberto
 * @param {object}  p.pedido             { idPedido, tipoPedido, nomeMarca, idFornecedor, porIntermediario, stReposicaoPedido }
 * @param {number}  [p.idDetalhePedido]  item em edição (modo EDIT)
 * @param {object}  p.usuarioLogado
 * @param {(itens: object[]) => void} [p.onSalvo]  recebe a lista atualizada de itens do pedido
 * @param {() => void} [p.onFechar]
 */
export const useItemPedido = ({ modo, show, pedido, idDetalhePedido, usuarioLogado, onSalvo, onFechar }) => {
  const { idPedido, tipoPedido, nomeMarca, idFornecedor, porIntermediario, stReposicaoPedido } = pedido;
  const editando = modo === MODO_ITEM.EDITAR;
  const queryClient = useQueryClient();

  // ---- item em edição ---------------------------------------------------------------------
  const consultaItem = useQuery(
    ['itemPedido', 'edicao', idDetalhePedido],
    () => buscarItemParaEdicao(idDetalhePedido),
    { enabled: editando && show && Boolean(idDetalhePedido), cacheTime: 0, staleTime: 0, refetchOnWindowFocus: false }
  );
  const item = consultaItem.data?.item ?? null;

  // ---- formulário -------------------------------------------------------------------------
  const [estadoGrade, setEstadoGrade] = useState({ detalhesGrade: {}, tamanhosAtivos: new Set() });
  const [produtoModelo, setProdutoModelo] = useState({ codBarras: '', idProduto: '' });
  const [termoPesquisa, setTermoPesquisa] = useState('');
  const tamanhoPreSelecionado = useRef(null);

  // O schema depende das listas (tamanhos, cores, materiais), que só existem depois do useForm.
  // O resolver lê sempre o schema mais recente por ref.
  const schemaRef = useRef(null);
  const resolver = useCallback(
    (valores, contexto, opcoes) => yupResolver(schemaRef.current)(valores, contexto, opcoes),
    []
  );

  const {
    control, handleSubmit, reset, watch, setValue, getValues, clearErrors, setError,
    formState: { errors }
  } = useForm({
    defaultValues: valoresIniciaisCriacao({ nomeMarca, stReposicaoPedido }),
    resolver,
    mode: 'onSubmit'
  });

  const reposicao = watch('reposicao');
  const categoriaGrade = watch('categoriaGrade');
  const estrutura = watch('estrutura');
  const grade = watch('grade') ?? {};
  const pesquisaProduto = watch('pesquisaProduto');
  const stReposicao = reposicao?.value || 'False';
  const stTransformado = editando ? (item?.STTRANSFORMADO || 'False') : 'False';
  const regras = regrasBloqueioItem({ stReposicao, stTransformado });

  // ---- listas de apoio (server state) ----------------------------------------------------------
  const { data: cores = VAZIO } = useQuery(['itemPedido', 'cores'], buscarCores, listaDeApoio);
  const { data: unidades = VAZIO } = useQuery(['itemPedido', 'unidades'], buscarUnidadesMedida, listaDeApoio);
  const { data: materiais = VAZIO } = useQuery(['itemPedido', 'materiais'], buscarTiposTecido, listaDeApoio);
  const { data: estruturas = VAZIO } = useQuery(['itemPedido', 'estruturas'], buscarEstruturas, listaDeApoio);
  const { data: locaisExposicao = VAZIO } = useQuery(['itemPedido', 'locaisExposicao'], buscarLocaisExposicao, listaDeApoio);

  const { data: categoriasGrade = VAZIO } = useQuery(
    ['itemPedido', 'categoriasGrade', tipoPedido],
    () => buscarCategoriasGrade(tipoPedido),
    { ...listaDeApoio, enabled: Boolean(tipoPedido) }
  );
  const { data: categoriasProduto = VAZIO } = useQuery(
    ['itemPedido', 'categoriasProduto', tipoPedido],
    () => buscarCategoriasProduto(tipoPedido),
    { ...listaDeApoio, enabled: Boolean(tipoPedido) }
  );
  const { data: fabricantes = VAZIO } = useQuery(
    ['itemPedido', 'fabricantes', idFornecedor],
    () => buscarFabricantesDoFornecedor(idFornecedor),
    { ...listaDeApoio, enabled: Boolean(idFornecedor) }
  );
  const { data: tamanhos = VAZIO } = useQuery(
    ['itemPedido', 'tamanhos', categoriaGrade?.value],
    () => buscarTamanhosDaCategoria(categoriaGrade.value),
    { ...listaDeApoio, enabled: Boolean(categoriaGrade?.value) }
  );
  const { data: estilos = VAZIO } = useQuery(
    ['itemPedido', 'estilos', estrutura?.id],
    () => buscarEstilosDoGrupo(estrutura.id),
    { ...listaDeApoio, enabled: Boolean(estrutura?.id) }
  );
  const { data: produtosCadastrados = VAZIO, isFetching: buscandoProdutos } = useQuery(
    ['itemPedido', 'produtos', termoPesquisa],
    () => carregarProdutosComAnimacao(termoPesquisa),
    { staleTime: UMA_HORA, refetchOnWindowFocus: false, enabled: !editando && termoPesquisa.length > MINIMO_PESQUISA_PRODUTO }
  );

  schemaRef.current = useMemo(
    () => criarItemPedidoSchema({ modo, tamanhos, cores, materiais }),
    [modo, tamanhos, cores, materiais]
  );

  // ---- carga do item (legado: retornoEditarItemPedido) ---------------------------------------------
  useEffect(() => {
    if (!editando || !item) return;

    const gradeDoItem = estadoGradeEdicao(consultaItem.data?.grade);

    reset({ ...valoresIniciaisEdicao({ item, nomeMarca }), grade: gradeDoItem.grade });
    setEstadoGrade({ detalhesGrade: gradeDoItem.detalhesGrade, tamanhosAtivos: gradeDoItem.tamanhosAtivos });
    setProdutoModelo({ codBarras: item.NUCODBARRAS || '', idProduto: item.IDPRODUTO || '' });
  }, [editando, item]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- grade: zera/define índices ao carregar os tamanhos da categoria -------------------------------
  useEffect(() => {
    if (!tamanhos.length) return;

    const atual = getValues('grade') ?? {};

    if (Object.values(atual).some(valor => Number(valor) > 0)) return;

    setValue('grade', gradeInicial(tamanhos, tamanhoPreSelecionado.current));
    tamanhoPreSelecionado.current = null;
  }, [tamanhos]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- valores calculados (legado: atualiza_valor_QtdUnit) -------------------------------------------
  const recalcular = (alteracoes = {}) => {
    const atuais = getValues();
    const base = { ...atuais, ...alteracoes };

    const { vrLiquido, vrTotal, vrSugerido } = calcularValoresItem({
      vrBruto: base.vrBruto,
      percIpi: base.percIpi,
      percEncargos: base.percEncargos,
      desc1: base.desc1,
      desc2: base.desc2,
      desc3: base.desc3,
      quantidade: base.quantidade,
      vrSugeridoFixo: base.vrSugeridoFixo
    });

    setValue('vrLiquido', vrLiquido);
    setValue('vrTotal', vrTotal);
    setValue('vrSugerido', vrSugerido);
  };

  const alterarValorCalculado = (campo) => (evento) => {
    const valor = mascararValor(evento.target.value);

    setValue(campo, valor, { shouldDirty: true });
    recalcular({ [campo]: valor });
    clearErrors(campo);
  };

  const alterarQuantidade = (evento) => {
    const valor = apenasDigitos(evento.target.value);

    setValue('quantidade', valor, { shouldDirty: true });
    recalcular({ quantidade: valor });
    clearErrors(['quantidade', 'grade']);
  };

  const alterarQuantidadeCaixa = (evento) => {
    setValue('quantidadeCaixa', apenasDigitos(evento.target.value), { shouldDirty: true });
  };

  // Legado: o valor digitado em "sugerido" vira o sugerido fixo e deixa de ser recalculado (2,5x)
  const alterarSugerido = (evento) => {
    const valor = mascararValor(evento.target.value);

    setValue('vrSugerido', valor, { shouldDirty: true });
    setValue('vrSugeridoFixo', valor);
    clearErrors('vrSugerido');
  };

  // ---- selects que limpam dependentes ---------------------------------------------------------------
  const alterarCategoriaGrade = (opcao) => {
    if (opcao?.value === categoriaGrade?.value) return;

    setValue('categoriaGrade', opcao, { shouldDirty: true });
    setValue('grade', {});
    setEstadoGrade(anterior => ({ ...anterior, tamanhosAtivos: new Set() }));
    clearErrors(['categoriaGrade', 'grade']);
  };

  const alterarEstrutura = (opcao) => {
    setValue('estrutura', opcao, { shouldDirty: true });
    setValue('estilo', null);
    clearErrors(['estrutura', 'estilo']);
  };

  // ---- grade ------------------------------------------------------------------------------------
  const alterarIndiceGrade = (idTamanho, valor) => {
    const id = String(idTamanho);
    const forcarMinimo = stTransformado === 'True' && estadoGrade.detalhesGrade[id] !== undefined;

    setValue('grade', { ...getValues('grade'), [id]: normalizarIndiceGrade(valor, forcarMinimo) }, { shouldDirty: true });
    clearErrors('grade');
  };

  // ---- reposição e produto cadastrado ---------------------------------------------------------------
  const pesquisarProdutos = () => {
    const termo = String(getValues('pesquisaProduto') || '').trim();

    if (termo.length > MINIMO_PESQUISA_PRODUTO) setTermoPesquisa(termo);
  };

  const preencherDadosProduto = async (produto) => {
    const procurar = (lista, campo, valor) => lista.find(registro => String(registro[campo]) === String(valor));
    const definir = (campo, opcao) => setValue(campo, opcao ?? null, { shouldDirty: true });

    setValue('descricao', produto.DSNOME || '');
    setValue('referencia', produto.NUREFERENCIA || '');
    setValue('vrCusto', numeroParaTexto(produto.PRECOCUSTO));
    setValue('vrVenda', numeroParaTexto(produto.PRECOVENDA));
    setProdutoModelo({ codBarras: produto.NUCODBARRAS || '', idProduto: produto.IDPRODUTO || '' });

    definir('fabricante', opcoesFabricante(fabricantes).find(o => String(o.value) === String(produto.IDFABRICANTE)));
    definir('unidade', opcoesUnidade(unidades).find(o => String(o.value) === String(produto.UND)));

    const cor = opcoesCor(cores).flatMap(g => g.options).find(o => String(o.value) === String(produto.IDCOR));
    definir('cor', cor);

    const material = opcoesMaterial(materiais).find(o => String(o.value) === String(produto.IDTIPOTECIDO));
    definir('tipoMaterial', material);

    const categoriaDaGrade = opcoesCategoriaGrade(categoriasGrade).find(o => String(o.value) === String(produto.IDCATEGORIAPEDIDO));
    const mesmaCategoria = categoriaDaGrade && String(categoriaDaGrade.value) === String(categoriaGrade?.value);

    definir('categoriaGrade', categoriaDaGrade);

    if (produto.IDTAMANHO) {
      const idTamanho = String(produto.IDTAMANHO);

      tamanhoPreSelecionado.current = idTamanho;
      setEstadoGrade(anterior => ({ ...anterior, tamanhosAtivos: new Set([idTamanho]) }));

      if (mesmaCategoria && tamanhos.length) {
        setValue('grade', gradeInicial(tamanhos, idTamanho));
        tamanhoPreSelecionado.current = null;
      } else {
        setValue('grade', {});
      }
    }

    const estruturaDoProduto = opcoesEstrutura(estruturas).flatMap(g => g.options)
      .find(o => String(o.value) === String(produto.IDSUBGRUPOESTRUTURA));
    definir('estrutura', estruturaDoProduto);

    let estiloDoProduto = null;

    if (produto.IDGRUPOESTRUTURA && produto.IDESTILO) {
      try {
        const doGrupo = await queryClient.fetchQuery(
          ['itemPedido', 'estilos', produto.IDGRUPOESTRUTURA],
          () => buscarEstilosDoGrupo(produto.IDGRUPOESTRUTURA),
          { staleTime: UMA_HORA }
        );

        estiloDoProduto = opcoesEstilo(doGrupo).find(o => String(o.value) === String(produto.IDESTILO)) ?? null;
      } catch {
        estiloDoProduto = null;
      }
    }

    definir('estilo', estiloDoProduto);
    definir('categoria', opcoesCategoriaProduto(categoriasProduto).find(o => String(o.value) === String(produto.IDCATEGORIAS)));
    definir('localExposicao', opcoesLocalExposicao(locaisExposicao).find(o => String(o.value) === String(produto.IDLOCALEXPOSICAO)));
    definir('ecommerce', optionsReposicao.find(o => String(o.value) === String(produto.STECOMMERCE)));
    definir('redeSocial', optionsReposicao.find(o => String(o.value) === String(produto.STREDESOCIAL)));
  };

  // Campos vazios no cadastro do produto modelo (legado: opção bloqueada na lista)
  const camposVaziosDoProduto = (produto) =>
    Object.keys(produto).filter(chave => !String(produto[chave] ?? '').trim().length);

  const selecionarProduto = async (opcao) => {
    setValue('produtoSelecionado', opcao);

    if (!opcao) return;

    const produto = produtosCadastrados.find(p => String(p.IDPRODUTO) === String(opcao.value));

    if (!produto) return;

    const vazios = camposVaziosDoProduto(produto);

    const { isConfirmed } = vazios.length
      ? await Swal.fire({
        title: 'Produto com campos vazios',
        html: `Este produto possui campos vazios/divergentes:<br><b>${vazios.join(', ')}</b><br><br>Deseja preencher os dados mesmo assim?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sim, preencher',
        cancelButtonText: 'Cancelar',
        customClass: { container: 'custom-swal' }
      })
      : await Swal.fire({
        title: 'Preencher dados do produto?',
        text: 'Deseja preencher os dados do produto selecionado na pesquisa? Esta ação é recomendada para produtos de reposição.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sim',
        cancelButtonText: 'Não',
        customClass: { container: 'custom-swal' }
      });

    if (!isConfirmed) {
      setValue('produtoSelecionado', null);
      return;
    }

    await preencherDadosProduto(produto);
  };

  // Legado: selecaoreposicao()
  const alterarReposicao = async (opcao) => {
    if (opcao?.value === 'True') {
      const opcaoProduto = getValues('produtoSelecionado');
      const produto = produtosCadastrados.find(p => String(p.IDPRODUTO) === String(opcaoProduto?.value));

      if (!produto) {
        setValue('reposicao', optionsReposicao.find(o => o.value === 'False'));
        await avisar('Nenhum produto selecionado!', 'Pesquise e selecione um produto da lista e tente novamente!');
        return;
      }

      setValue('reposicao', opcao);
      await preencherDadosProduto(produto);
      return;
    }

    setValue('reposicao', opcao);
    setValue('grade', gradeInicial(tamanhos));
    setEstadoGrade(anterior => ({ ...anterior, tamanhosAtivos: new Set() }));
  };

  // ---- gravação -----------------------------------------------------------------------------------
  const idFuncionario = usuarioLogado?.id;

  const mutacao = useMutation(
    async (payload) => {
      if (editando) await editarItem(payload);
      else await incluirItem(payload);

      await recalcularTotaisPedido(idPedido);

      // Falha no log não pode desfazer a gravação
      await registrarLogItem({
        idFuncionario,
        pathFuncao: editando ? 'COMPRAS/ALTERAR PRODUTO PEDIDO' : 'COMPRAS/INCLUSAO ITEM PEDIDO',
        dados: payload
      }).catch(erro => console.error('Erro ao gerar o LOG:', erro));

      return buscarItensDoPedido(idPedido);
    },
    {
      onSuccess: (itens) => {
        Swal.fire({
          icon: 'success',
          title: `Item ${editando ? 'Editado no' : 'Incluido no'} Pedido: ${idPedido} com Sucesso!`,
          showConfirmButton: false,
          timer: 3000,
          customClass: { container: 'custom-swal' }
        });

        onSalvo?.(itens);

        // Legado: ao editar o modal fecha; ao incluir permanece aberto para o próximo item
        if (editando) onFechar?.();
      },
      onError: async (erro, payload) => {
        await registrarLogItem({
          idFuncionario,
          pathFuncao: editando ? 'COMPRAS / ERRO AO ALTERAR PRODUTO NO PEDIDO' : 'COMPRAS / ERRO AO INCLUIR PRODUTO NO PEDIDO',
          dados: payload
        }).catch(e => console.error('Erro ao gerar o LOG:', e));

        Swal.fire({
          icon: 'error',
          title: 'Erro',
          text: mensagemDaApi(erro) || (editando ? 'Erro ao tentar editar os dados!' : 'Erro ao tentar incluir o item no pedido!'),
          customClass: { container: 'custom-swal' }
        });
      }
    }
  );

  const gravar = async (valores) => {
    const dadosGrade = montarGrade({
      quantidade: valores.quantidade,
      grade: valores.grade,
      detalhesGrade: estadoGrade.detalhesGrade
    });

    const parametrosComuns = {
      valores,
      grade: dadosGrade,
      idFuncionario,
      porIntermediario,
      codBarras: stReposicao === 'True' ? produtoModelo.codBarras : '',
      idProduto: stReposicao === 'True' ? produtoModelo.idProduto : ''
    };

    if (editando) {
      const { isConfirmed } = await Swal.fire({
        title: 'Certeza que deseja Editar os dados?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sim',
        cancelButtonText: 'Não',
        customClass: { container: 'custom-swal' }
      });

      if (!isConfirmed) return;

      // Edição mantém os dados do produto modelo do próprio item
      await mutacao.mutateAsync(montarPayloadEdicao({
        ...parametrosComuns,
        idDetalhePedido: item?.IDDETPEDIDO,
        codBarras: produtoModelo.codBarras,
        idProduto: produtoModelo.idProduto
      })).catch(() => { /* tratado em onError */ });

      return;
    }

    if (stReposicao === 'False' && await existeProdutoComMesmaDescricao(valores.descricao)) {
      await avisar('Já existe um produto cadastrado com a mesma descrição digitada!', 'Edite e tente novamente!');
      setError('descricao', { type: 'manual', message: 'Já existe um produto cadastrado com a mesma descrição.' });
      return;
    }

    if (await existeItemNoPedido({ idPedido, descricao: valores.descricao, referencia: valores.referencia })) {
      await avisar('Este produto já existe no pedido!', 'Caso queira incrementar quantidade, volte e edite o item referente!');
      return;
    }

    await mutacao.mutateAsync(montarPayloadInclusao({ ...parametrosComuns, idPedido }))
      .catch(() => { /* tratado em onError */ });
  };

  return {
    // estado do formulário
    control,
    errors,
    clearErrors,
    editando,
    carregando: editando && consultaItem.isLoading,
    erroAoCarregar: editando && (consultaItem.isError || (consultaItem.isSuccess && !item)),
    gravando: mutacao.isLoading,
    stReposicao,
    stTransformado,
    regras,
    // o select de reposição só pode ser alterado enquanto o pedido ainda não tem itens
    reposicaoTravada: editando || Boolean(stReposicaoPedido),

    // opções dos selects
    opcoes: {
      fabricantes: opcoesFabricante(fabricantes),
      unidades: opcoesUnidade(unidades),
      cores: opcoesCor(cores),
      materiais: opcoesMaterial(materiais),
      categoriasGrade: opcoesCategoriaGrade(categoriasGrade),
      estruturas: opcoesEstrutura(estruturas),
      estilos: opcoesEstilo(estilos),
      categoriasProduto: opcoesCategoriaProduto(categoriasProduto),
      locaisExposicao: opcoesLocalExposicao(locaisExposicao),
      simNao: optionsReposicao,
      produtos: produtosCadastrados.map(produto => {
        const vazios = camposVaziosDoProduto(produto);

        return {
          value: produto.IDPRODUTO,
          label: `${produto.NUCODBARRAS} - ${produto.DSNOME}`,
          isDisabled: vazios.length > 0,
          title: vazios.length ? `Produto com campos vazios: ${vazios.join(', ')}` : produto.DSNOME
        };
      })
    },
    buscandoProdutos,
    pesquisaProduto,

    // grade
    tamanhos,
    grade,
    totalIndices: totalIndicesGrade(grade),
    tamanhosAtivos: estadoGrade.tamanhosAtivos,

    // handlers
    alterarValorCalculado,
    alterarQuantidade,
    alterarQuantidadeCaixa,
    alterarSugerido,
    alterarCategoriaGrade,
    alterarEstrutura,
    alterarIndiceGrade,
    alterarReposicao,
    pesquisarProdutos,
    selecionarProduto,
    enviar: handleSubmit(gravar)
  };
};
