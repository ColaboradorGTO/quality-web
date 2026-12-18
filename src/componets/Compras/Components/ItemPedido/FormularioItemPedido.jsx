import { Controller } from "react-hook-form";
import Select from "react-select";
import { MdLockOutline } from "react-icons/md";
import FormField from "../../../Formularios/FormField";
import { AlertError } from "../../../Inputs/alertError";
import { SelectList } from "../../../Buttons/menuList";
import { FooterModal } from "../../../Modais/FooterModal/footerModal";
import { ButtonTypeModal } from "../../../Buttons/ButtonTypeModal";
import { estadoInputGrade, isTamanhoDiversos } from "./itemPedidoUtils";
import { estiloOpcaoBloqueavel } from "./itemPedidoOptions";

const CABECALHO_MENU = {
  padding: "8px 12px",
  background: "#7a59ad",
  color: "#ffffff",
  fontSize: "14px"
};

const CampoSelect = ({ id, rotulo, nome, control, errors, clearErrors, opcoes, desabilitado, aoAlterar, comCabecalho, ...resto }) => {
  const Componente = comCabecalho ? SelectList : Select;
  const propsExtras = comCabecalho ? { menuHeaderTitle: "Selecione", menuHeaderStyle: CABECALHO_MENU } : {};

  return (
    <Controller
      name={nome}
      control={control}
      render={({ field }) => (
        <>
          <label className="form-label" htmlFor={id}>{rotulo}</label>
          <Componente
            inputId={id}
            value={field.value}
            options={opcoes}
            placeholder="Selecione..."
            isDisabled={desabilitado}
            onChange={(opcao) => {
              (aoAlterar ?? field.onChange)(opcao);
              clearErrors(nome);
            }}
            {...propsExtras}
            {...resto}
          />
          {errors[nome] && <AlertError error={errors[nome]} onClose={clearErrors} fieldName={nome} />}
        </>
      )}
    />
  );
};

const CampoTexto = ({ nome, rotulo, control, errors, clearErrors, aoAlterar, somenteLeitura = false }) => (
  <Controller
    name={nome}
    control={control}
    render={({ field }) => (
      <FormField
        label={rotulo}
        name={nome}
        type="text"
        value={field.value ?? ''}
        onChange={(evento) => {
          if (aoAlterar) aoAlterar(evento);
          else field.onChange(evento.target.value);
          clearErrors(nome);
        }}
        errors={errors}
        clearErrors={clearErrors}
        readOnly={somenteLeitura}
      />
    )}
  />
);

export const FormularioItemPedido = ({ form, onFechar }) => {
  const {
    control, errors, clearErrors, editando, gravando, regras, opcoes, reposicaoTravada,
    tamanhos, grade, totalIndices, tamanhosAtivos, stReposicao,
    alterarValorCalculado, alterarQuantidade, alterarQuantidadeCaixa, alterarSugerido, alterarCategoriaGrade, alterarEstrutura,
    alterarIndiceGrade, alterarReposicao, pesquisarProdutos, selecionarProduto, buscandoProdutos, enviar
  } = form;

  const base = { control, errors, clearErrors };
  const estiloCor = { styles: estiloOpcaoBloqueavel, getOptionDisabled: (opcao) => !!opcao.isDisabled };

  return (
    <form onSubmit={enviar} noValidate>
      <div className="form-group">
        <div className="row">
          <div className="col-sm-12">
            <CampoTexto {...base} nome="nomeMarca" rotulo="Pedido para a Marca" somenteLeitura />
          </div>
        </div>
      </div>

      {!editando && (
        <div className="form-group">
          <div className="row">
            <div className="col-sm-6">
              <Controller
                name="pesquisaProduto"
                control={control}
                render={({ field }) => (
                  <FormField
                    label="Pesquisar Referencia/Produto"
                    name="pesquisaProduto"
                    type="text"
                    value={field.value ?? ''}
                    onChange={(evento) => field.onChange(evento.target.value)}
                    onBlur={pesquisarProdutos}
                    errors={errors}
                    clearErrors={clearErrors}
                  />
                )}
              />
            </div>
            <div className="col-sm-6">
              <Controller
                name="produtoSelecionado"
                control={control}
                render={({ field }) => (
                  <>
                    <label className="form-label" htmlFor="listaProdutosPedidos">Produtos Cadastrados / Cod Barras - Nome</label>
                    <Select
                      inputId="listaProdutosPedidos"
                      value={field.value}
                      options={opcoes.produtos}
                      isLoading={buscandoProdutos}
                      isClearable
                      placeholder="Selecione..."
                      noOptionsMessage={() => 'Pesquise por mais de 5 caracteres'}
                      onChange={selecionarProduto}
                      formatOptionLabel={(opcao) => (
                        <span title={opcao.title} style={opcao.isDisabled ? { color: '#000', fontWeight: 500 } : {}}>
                          {opcao.isDisabled && <MdLockOutline size={25} color="#f63c97" />}
                          {opcao.label}
                        </span>
                      )}
                    />
                  </>
                )}
              />
            </div>
          </div>
        </div>
      )}

      <div className="form-group">
        <div className="row">
          <div className="col-sm-6">
            <CampoSelect
              {...base}
              id="reposicaoItem"
              nome="reposicao"
              rotulo="Reposição"
              opcoes={opcoes.simNao}
              desabilitado={reposicaoTravada}
              aoAlterar={alterarReposicao}
            />
          </div>
          <div className="col-sm-6">
            <CampoTexto {...base} nome="descricao" rotulo="Descrição Produto" somenteLeitura={regras.bloquearCadastro} />
          </div>
        </div>
      </div>

      <hr />

      <div className="form-group">
        <div className="row">
          <div className="col-sm-3">
            <CampoTexto {...base} nome="vrCusto" rotulo="VR Custo" somenteLeitura />
          </div>
          <div className="col-sm-3">
            <CampoTexto {...base} nome="vrVenda" rotulo="VR Venda" somenteLeitura />
          </div>
        </div>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-sm-2">
            <CampoTexto {...base} nome="quantidade" rotulo="Quantidade" aoAlterar={alterarQuantidade} />
          </div>
          <div className="col-sm-2">
            <CampoTexto
              {...base}
              nome="quantidadeCaixa"
              rotulo="QTD Caixas"
              aoAlterar={alterarQuantidadeCaixa}
            />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="referencia" rotulo="Referência" somenteLeitura={regras.bloquearReferencia} />
          </div>
          <div className="col-sm-6">
            <CampoSelect {...base} id="fabricanteItem" nome="fabricante" rotulo="Fabricante" opcoes={opcoes.fabricantes} desabilitado={regras.bloquearCadastro} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-sm-4">
            <CampoSelect {...base} id="unidadeItem" nome="unidade" rotulo="Unidade" opcoes={opcoes.unidades} desabilitado={regras.bloquearCadastro} />
          </div>
          <div className="col-sm-4">
            <CampoSelect {...base} id="corItem" nome="cor" rotulo="Cor" opcoes={opcoes.cores} desabilitado={regras.bloquearCadastro} comCabecalho {...estiloCor} />
          </div>
          <div className="col-sm-4">
            <CampoSelect {...base} id="materialItem" nome="tipoMaterial" rotulo="Tipo de Material" opcoes={opcoes.materiais} desabilitado={regras.bloquearCadastro} comCabecalho {...estiloCor} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-sm-4">
            <CampoSelect
              {...base}
              id="categoriaGradeItem"
              nome="categoriaGrade"
              rotulo="Categoria Grade"
              opcoes={opcoes.categoriasGrade}
              desabilitado={regras.bloquearCadastro}
              aoAlterar={alterarCategoriaGrade}
            />
          </div>
          <div className="col-sm-4">
            <CampoSelect
              {...base}
              id="estruturaItem"
              nome="estrutura"
              rotulo="Estrutura"
              opcoes={opcoes.estruturas}
              desabilitado={regras.bloquearCadastro}
              aoAlterar={alterarEstrutura}
              comCabecalho
            />
          </div>
          <div className="col-sm-4">
            <CampoSelect {...base} id="estiloItem" nome="estilo" rotulo="Estilo" opcoes={opcoes.estilos} desabilitado={regras.bloquearCadastro} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-sm-3">
            <CampoSelect {...base} id="categoriaItem" nome="categoria" rotulo="Categorias" opcoes={opcoes.categoriasProduto} desabilitado={regras.bloquearCadastro} />
          </div>
          <div className="col-sm-3">
            <CampoSelect {...base} id="localExposicaoItem" nome="localExposicao" rotulo="Local Exposição" opcoes={opcoes.locaisExposicao} desabilitado={regras.bloquearCadastro} />
          </div>
          <div className="col-sm-3">
            <CampoSelect {...base} id="ecommerceItem" nome="ecommerce" rotulo="E-commerce" opcoes={opcoes.simNao} desabilitado={regras.bloquearComplementos} />
          </div>
          <div className="col-sm-3">
            <CampoSelect {...base} id="redeSocialItem" nome="redeSocial" rotulo="Rede Social" opcoes={opcoes.simNao} desabilitado={regras.bloquearComplementos} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-sm-2">
            <CampoTexto {...base} nome="vrBruto" rotulo="VR Bruto" aoAlterar={alterarValorCalculado('vrBruto')} />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="percIpi" rotulo="IPI (%)" aoAlterar={alterarValorCalculado('percIpi')} somenteLeitura={regras.bloquearComplementos} />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="percEncargos" rotulo="Encargos (%)" aoAlterar={alterarValorCalculado('percEncargos')} somenteLeitura={regras.bloquearComplementos} />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="desc1" rotulo="Desconto I (%)" aoAlterar={alterarValorCalculado('desc1')} />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="desc2" rotulo="Desconto II (%)" aoAlterar={alterarValorCalculado('desc2')} />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="desc3" rotulo="Desconto III (%)" aoAlterar={alterarValorCalculado('desc3')} />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="vrLiquido" rotulo="VR Líquido" somenteLeitura />
          </div>
          <div className="col-sm-2">
            <CampoTexto {...base} nome="vrSugerido" rotulo="VR Sugerido" aoAlterar={alterarSugerido} somenteLeitura={regras.bloquearComplementos} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-sm-4">
            <CampoTexto {...base} nome="vrTotal" rotulo="VR Total" somenteLeitura />
          </div>
          <div className="col-sm-8">
            <CampoTexto {...base} nome="observacao" rotulo="Observação" somenteLeitura={regras.bloquearComplementos} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">QTD/TAMANHOS</label>

        {errors.grade && (
          <div className="alert alert-danger mt-2">
            {String(errors.grade.message).split('\n').map((erro, indice) => <div key={indice}>{erro}</div>)}
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 mt-2" style={{ maxWidth: '100%' }}>
          {tamanhos.map((tamanho) => {
            const id = String(tamanho.IDTAMANHO);
            const desabilitado = estadoInputGrade({ tamanho, stReposicao, tamanhosAtivos });
            const diversos = isTamanhoDiversos(tamanho.DSTAMANHO);

            return (
              <div key={id} className="d-flex flex-column align-items-center">
                <label className="form-label text-center mb-1" htmlFor={`tamanho-${id}`} style={{ fontSize: '0.8rem', minWidth: '60px' }}>
                  {tamanho.DSTAMANHO}
                </label>
                <input
                  type="text"
                  id={`tamanho-${id}`}
                  name={`tamanho-${id}`}
                  value={Number(grade[id] || 0)}
                  title={diversos ? 'A Grade Diversos Possui Gradeamento Unico!' : ''}
                  className="form-control text-center"
                  style={{ width: '60px', minWidth: '50px', maxWidth: '80px', flex: '0 0 auto', fontSize: '0.9rem' }}
                  disabled={desabilitado}
                  readOnly={desabilitado}
                  onChange={(evento) => alterarIndiceGrade(id, evento.target.value)}
                />
              </div>
            );
          })}
        </div>

        {totalIndices > 0 && <span className="text-info">Total de Índices: {totalIndices}</span>}
      </div>

      <FooterModal
        ButtonTypeFechar={ButtonTypeModal}
        onClickButtonFechar={onFechar}
        textButtonFechar="Fechar"
        corFechar="secondary"

        ButtonTypeCadastrar={ButtonTypeModal}
        textButtonCadastrar={editando ? 'Editar' : 'Incluir'}
        corCadastrar="success"
        disabled={gravando}
      />
    </form>
  );
};
