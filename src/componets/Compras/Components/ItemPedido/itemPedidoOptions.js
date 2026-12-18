// Montagem das opções dos selects do item do pedido (react-select).
import { NOMES_BLOQUEADOS_PRODUTO_NOVO } from "./itemPedidoUtils";

const COR_BLOQUEADA = "#f63c97";

const estaBloqueado = (registro, nome) =>
  String(registro?.STBLOQUEADOPARACADASTROPRODUTONOVO) === "True"
  || NOMES_BLOQUEADOS_PRODUTO_NOVO.includes(String(nome || "").trim().toUpperCase());

const comSigla = (nome, sigla) => (sigla ? `${nome} - ${sigla}` : nome);

export const opcoesEstrutura = (estruturas = []) => {
  const grupos = new Map();

  estruturas.forEach((item) => {
    if (!grupos.has(item.DS_GRUPO)) {
      grupos.set(item.DS_GRUPO, { label: item.DS_GRUPO, options: [] });
    }

    grupos.get(item.DS_GRUPO).options.push({
      value: item.ID_ESTRUTURA,
      label: item.ESTRUTURA,
      id: item.ID_GRUPO,
      original: item
    });
  });

  return Array.from(grupos.values());
};

export const opcoesCor = (cores = []) => {
  const grupos = new Map();

  cores.forEach((item) => {
    const nome = (item.DS_COR || "").trim();
    const chaveGrupo = String(item.ID_GRUPOCOR ?? "SEM_GRUPO");

    if (!grupos.has(chaveGrupo)) {
      grupos.set(chaveGrupo, { label: String(item.DS_GRUPOCOR || "SEM GRUPO").toUpperCase(), options: [] });
    }

    grupos.get(chaveGrupo).options.push({
      value: item.ID_COR,
      label: comSigla(nome, (item.DSSIGLA || "").trim()),
      isDisabled: estaBloqueado(item, nome),
      original: item
    });
  });

  return Array.from(grupos.values());
};

// Ativos primeiro, bloqueados no fim
export const opcoesMaterial = (materiais = []) => {
  const opcoes = materiais.map((item) => {
    const nome = (item.DSTIPOTECIDO || "").trim();

    return {
      value: item.IDTPTECIDO,
      label: comSigla(nome, (item.DSSIGLA || "").trim()),
      isDisabled: estaBloqueado(item, nome),
      original: item
    };
  });

  return [...opcoes.filter(o => !o.isDisabled), ...opcoes.filter(o => o.isDisabled)];
};

export const opcoesFabricante = (fabricantes = []) =>
  fabricantes.map(item => ({ value: item.IDFABRICANTE, label: `${item.IDFABRICANTE} - ${item.DSFABRICANTE}` }));

export const opcoesUnidade = (unidades = []) =>
  unidades.map(item => ({ value: item.IDUNIDADEMEDIDA, label: item.DSSIGLA }));

export const opcoesCategoriaGrade = (categorias = []) =>
  categorias.map(item => ({ value: item.IDCATEGORIAPEDIDO, label: `${item.TIPOPEDIDO} - ${item.DSCATEGORIAPEDIDO}` }));

export const opcoesEstilo = (estilos = []) =>
  estilos.map(item => ({ value: item.IDESTILO, label: `${item.IDESTILO} - ${item.DSESTILO}` }));

export const opcoesCategoriaProduto = (categorias = []) =>
  categorias.map(item => ({ value: item.IDCATEGORIAS, label: `${item.IDCATEGORIAS} - ${item.DSCATEGORIAS} - ${item.TPCATEGORIAS}` }));

export const opcoesLocalExposicao = (locais = []) =>
  locais.map(item => ({ value: item.IDLOCALEXPOSICAO, label: item.DSLOCALEXPOSICAO }));

export const estiloOpcaoBloqueavel = {
  option: (base, state) => ({
    ...base,
    color: state.data?.isDisabled ? COR_BLOQUEADA : base.color,
    cursor: state.data?.isDisabled ? "not-allowed" : "pointer"
  }),
  singleValue: (base, state) => ({
    ...base,
    color: state.data?.isDisabled ? COR_BLOQUEADA : base.color
  })
};
