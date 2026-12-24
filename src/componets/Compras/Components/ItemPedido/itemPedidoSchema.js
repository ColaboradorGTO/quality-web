import * as yup from "yup";
import {
  MODO_ITEM,
  corBloqueada,
  materialBloqueado,
  paraNumero,
  validarGrade
} from "./itemPedidoUtils";

const selecao = (rotulo) =>
  yup
    .object()
    .nullable()
    .test('selecionado', `${rotulo} é obrigatório.`, (opcao) => {
      const valor = opcao?.value;

      return valor !== undefined && valor !== null && String(valor).trim() !== '';
    });

const texto = (rotulo) => yup.string().trim().required(`${rotulo} é obrigatório.`);

const maiorQueZero = (rotulo) =>
  yup.string().test('maior-que-zero', `${rotulo} deve ser maior que zero.`, (valor) => paraNumero(valor) > 0);

// Legado: validarCamposCabecalho/validarCamposProdutoPedido (campos obrigatórios) + validarGradeamentoProduto
// + bloqueio de cor e material para produto novo.
export const criarItemPedidoSchema = ({ modo, tamanhos = [], cores = [], materiais = [] }) =>
  yup.object({
    nomeMarca: texto('Pedido para a Marca'),
    descricao: texto('Descrição do produto'),
    quantidade: maiorQueZero('Quantidade'),
    referencia: texto('Referência'),
    fabricante: selecao('Fabricante'),
    unidade: selecao('Unidade'),
    cor: selecao('Cor'),
    tipoMaterial: selecao('Tipo de Material'),
    categoriaGrade: selecao('Categoria Grade'),
    estrutura: selecao('Estrutura'),
    estilo: selecao('Estilo'),
    categoria: selecao('Categorias'),
    localExposicao: selecao('Local Exposição'),
    ecommerce: selecao('E-commerce'),
    redeSocial: selecao('Rede Social'),
    vrBruto: maiorQueZero('VR Bruto'),
    vrLiquido: maiorQueZero('VR Líquido'),
    vrSugerido: maiorQueZero('VR Sugerido'),
    vrTotal: maiorQueZero('VR Total'),
    desc1: yup.string(),
    desc2: yup.string(),
    desc3: yup.string(),
    percIpi: yup.string(),
    percEncargos: yup.string(),
    quantidadeCaixa: yup.string(),
    observacao: yup.string()
  })
    .test('cor-liberada', function validarCor(valores) {
      const produtoNovo = valores?.reposicao?.value !== 'True';

      if (produtoNovo && corBloqueada(cores, valores?.cor?.value)) {
        return this.createError({ path: 'cor', message: 'A Cor selecionada está bloqueada para cadastro em novos produtos!' });
      }

      return true;
    })
    .test('material-liberado', function validarMaterial(valores) {
      const produtoNovo = valores?.reposicao?.value !== 'True';

      if (produtoNovo && materialBloqueado(materiais, valores?.tipoMaterial?.value)) {
        return this.createError({ path: 'tipoMaterial', message: 'O Tipo de Material está bloqueado para cadastro em novos produtos!' });
      }

      return true;
    })
    .test('grade-valida', function validarGradeamento(valores) {
      const erros = validarGrade({
        quantidade: valores?.quantidade,
        grade: valores?.grade,
        tamanhos,
        stReposicao: valores?.reposicao?.value
      });

      return erros.length
        ? this.createError({ path: 'grade', message: erros.join('\n') })
        : true;
    })
    .label(modo === MODO_ITEM.EDITAR ? 'Edição do item' : 'Inclusão do item');
