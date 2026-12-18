import { Fragment } from "react"
import { ButtonType } from "../../../../Buttons/ButtonType";
import { MdContentCopy, MdMenu, MdMonetizationOn, MdOutlineCheck, MdOutlineCopyAll, MdOutlineEdit, MdOutlineKeyboardReturn, MdOutlinePayment, MdOutlinePictureAsPdf, MdOutlineVisibility } from "react-icons/md";
import { ResultadoResumo } from "../../../../ResultadoResumo/ResultadoResumo";
import { formatMoeda } from "../../../../../utils/formatMoeda";
import { toFloat } from "../../../../../utils/toFloat";
import { ActionMainNovoPedido } from "../../../../Actions/ActionMainNovoPedido";
import { InputSelectActionPedido } from "../../../../Inputs/InputSelectActionPedido";
import { InputFieldPedido } from "../../../../Buttons/InputActionPedido";
import { InputFieldCheckBox } from "../../.././../Inputs/InputChekBox";
import { usePedidoCompras } from "../../../hooks/usePedidoCompras";
import { optionsTipoFrete, optionsTipoPedido, optionsEnviar, optionsFiscal } from "../../../../../../parceiro.json"
import { ActionListaPedidos } from "./actionListaPedidos";
import { ButtonTypeCompras } from "../../../../Buttons/Button";
import { ModalItemPedido } from "../../ItemPedido/ModalItemPedido";
import { MODO_ITEM } from "../../ItemPedido/itemPedidoUtils";
import { ActionPesquisaNovoPedido } from "../../ActionNovoPedido/actionPesquisaNovoPedido";
import { FaRegSave } from "react-icons/fa";
import { FaListCheck } from "react-icons/fa6";
import { Alert } from "../../../../Inputs/alert";

export const ActionEditarPedido = ({
  usuarioLogado,
  optionsModulos,
  dadosVisualizarPedido,
  setDadosVisualizarPedido,
  dadosDetalhePedido,
  setDadosDetalhePedido,
  actionVisualizarPedido,
  actionEditarPedido,
  setActionEditarPedido,
  setActionVisualizarPedido,
  actionHome,
  setActionHome
}) => {

  const {
    marcaSelecionada,
    setMarcaSelecionada,
    fornecedorSelecionado,
    setFornecedorSelecionado,
    compradorSelecionado,
    setCompradorSelecionado,
    fiscalSelecionado,
    setFiscalSelecionado,
    enviarSelecionado,
    setEnviarSelecionado,
    condicoesPagamentosSelecionado,
    setCondicoesPagamentosSelecionado,
    obsFornecedor,
    setObsFornecedor,
    obsInterna,
    setObsInterna,
    tipoPedidoSelecionado,
    setTipoPedidoSelecionado,
    vendedor,
    setVendedor,
    emailVendedor,
    setEmailVendedor,
    desconto1,
    setDesconto1,
    desconto2,
    setDesconto2,
    desconto3,
    setDesconto3,
    totalLiq,
    setTotalLiq,
    comissao,
    setComissao,
    transportadoraSelecionada,
    setTransportadoraSelecionada,
    freteSelecionado,
    setFreteSelecionado,
    dataPesquisaFim,
    setDataPesquisaFim,
    dataPesquisaInicio,
    setDataPesquisaInicio,
    idResumoPedido,
    setIdResumoPedido,
    checked,
    setChecked,
    disabledChecked,
    setDisabledChecked,
    modalIncluirProdutoPedido,
    setModalIncluirProdutoPedido,
    setIdPedidoPrimario,
    idPedidoPrimario,
    setTotalBruto,
    totalBruto,
    setQtdProdutos,
    qtdProdutos,
    setTituloSubheader,
    tituloSubheader,
    setDadosDetalheProdutoPedido,
    dadosDetalheProdutoPedido, 
    setCamposHabilitados,
    camposHabilitados, 
    setActionPesquisarNovoPedido,
    actionPesquisarNovoPedido, 
    setCheckboxIntermediario,
    checkboxIntermediario, 
    setBotoesVisiveis,
    botoesVisiveis, 
    setDadosProdutosPedido,
    dadosProdutosPedido, 
    dadosFornecedores,
    dadosComprador,
    dadosMarcas,
    dadosPagamentos,
    dadosTransportador,
    verificaDadosDoFornecedorSelecionado,
    pendenciasFornecedor,
    onIncluirProdutoPedido,
    handleClonarCabecalhoPedido,
    handleSalvarPedido,
    handleClonarPedido,
    handleIncluir,
    dadosUltimosPedidos,
    dadosCabecalhoClonado,
    handleFecharPedido,
    dataPedido,
    setDataPedido,
    dataPrevisaoEntrega,
    setDataPrevisaoEntrega
  } = usePedidoCompras({
    usuarioLogado,
    optionsModulos,
    dadosVisualizarPedido,
    setDadosVisualizarPedido,
    dadosDetalhePedido,
    setDadosDetalhePedido
  });

  const bloqueado = !camposHabilitados;

  // Dados do pedido que o modal de item precisa (incluir e editar)
  const pedidoParaItem = {
    idPedido: idResumoPedido,
    tipoPedido: tipoPedidoSelecionado?.value,
    nomeMarca: marcaSelecionada?.label,
    idFornecedor: fornecedorSelecionado?.value,
    porIntermediario: Boolean(checkboxIntermediario?.checked ?? checked),
    // Enquanto o pedido não tem item a reposição é escolhida no modal; depois fica travada
    stReposicaoPedido: dadosDetalhePedido?.[0]?.STREPOSICAO || dadosUltimosPedidos?.[0]?.STREPOSICAO || ''
  };
 

  const handleNovoPedido = () => {
    // setActionVisualizandoNovoPedido(false);
    setActionPesquisarNovoPedido(true);
  }

  const handleReturn = () => {
    setActionHome(true)
    setActionVisualizarPedido(false)
    setActionEditarPedido(false)
  }

  // Novo Pedido substitui a tela de edição (exibe uma OU outra)
  if (actionPesquisarNovoPedido) {
    return (
      <ActionPesquisaNovoPedido
        usuarioLogado={usuarioLogado}
        dadosVisualizarPedido={dadosVisualizarPedido}
        dadosDetalhePedido={dadosDetalhePedido}
      />
    );
  }

  return (

    <Fragment>
      <ActionMainNovoPedido
        lBinkComponentAnterior={["Home"]}
        linkComponent={["Novo Pedido"]}
        subTitle={tituloSubheader}
        
        cardVendas={true}
        valorVendas={formatMoeda(totalBruto)}
        nomeVendas="Valor Bruto Pedido"
        IconVendas={MdMonetizationOn}
        iconSize={100}
        iconColor={"#fff"}
  
        cardTicketMedio={true}
        valorTicketMedio={formatMoeda(totalLiq)}
        nomeTicketMedio="Valor Líquido Pedido"
        IconTicketMedio={MdMonetizationOn}
  
        cardCliente={true}
        numeroCliente={qtdProdutos}
        nomeCliente="QTD Produtos"
        IconNumeroCliente={MdOutlinePayment}

        InputCheckBoxPedido={InputFieldCheckBox}
        labelCheckBoxPedido={"Pedido Por Intermediário"}
        checkedCheckBoxPedido={checkboxIntermediario.checked}
        disabledCheckBoxTipoPedido={checkboxIntermediario.disabled}
        valueCheckBoxPedido={checked}
        onChangeCheckBoxPedido={(e) => {
          const marcado = e.target.checked;
          setChecked(marcado);
          setCheckboxIntermediario(prev => ({ ...prev, checked: marcado }));
        }}
        

        InputSelectFornecedorComponent={InputSelectActionPedido}
        labelSelectFornecedor={"Lista Fornecedores"}
        optionsFornecedores={[
          { value: '', label: 'selecione' },
          ...dadosFornecedores.map(item => ({
            value: item.IDFORNECEDOR,
            label: `${item.NOFANTASIA} // ${item.NUCNPJ} // ${item.NORAZAOSOCIAL}`

          }))
        ]}
        valueSelectFornecedor={fornecedorSelecionado}
        onChangeSelectFornecedor={(e) => {
          // legado: onchange do #idforn → verificaDadosDoFornecedorSelecionado()
          setFornecedorSelecionado(e);
          verificaDadosDoFornecedorSelecionado(true, e);
        }}
        readOnlyFornecedor={bloqueado}

        InputFieldDTInicioComponent={InputFieldPedido}
        labelInputDTInicio={"Data Pedido"}
        valueInputFieldDTInicio={dataPedido}
        onChangeInputFieldDTInicio={(e) => {
          setDataPedido(e.target.value);
          setDataPesquisaInicio(e.target.value);
        }}
        readOnlyDTInicio={bloqueado}

        InputFieldDTFimComponent={InputFieldPedido}
        labelInputDTFim={"Data Entrega"}
        valueInputFieldDTFim={dataPrevisaoEntrega}
        onChangeInputFieldDTFim={(e) => {
          setDataPrevisaoEntrega(e.target.value);
          setDataPesquisaFim(e.target.value);
        }}
        readOnlyDTFim={bloqueado}

        InputSelectFiscalComponent={InputSelectActionPedido}
        labelSelectFiscal={"Tipo Fiscal"}
        optionsFiscal={optionsFiscal}
        valueSelectFiscal={fiscalSelecionado}
        onChangeSelectFiscal={(e) => setFiscalSelecionado(e)}
        readOnlyFiscal={bloqueado}

        InputSelectEnviarComponent={InputSelectActionPedido}
        labelSelectEnviar={"Enviar"}
        optionsSelectEnviar={optionsEnviar}
        valueSelectEnviar={enviarSelecionado}
        onChangeSelectEnviar={(e) => setEnviarSelecionado(e)}
        readOnlyEnviar={bloqueado}

        InputSelectCompradorComponent={InputSelectActionPedido}
        labelSelectComprador={"Comprador"}
        optionsCompradores={dadosComprador.map((item) => {
          return {
            value: item.IDFUNCIONARIO,
            label: item.NOFUNCIONARIO
          }
        })}
        valueSelectComprador={compradorSelecionado}
        onChangeSelectComprador={(e) => setCompradorSelecionado(e)}
        readOnlyComprador={bloqueado}
       

        InputSelectMarcasComponent={InputSelectActionPedido}
        labelSelectMarcas={"Marca"}
        optionsMarcas={dadosMarcas.map((item) => {
          return {
            value: item.IDGRUPOEMPRESARIAL,
            label: item.DSGRUPOEMPRESARIAL
          }
        })}
        valueSelectMarca={marcaSelecionada}
        onChangeSelectMarcas={(e) => setMarcaSelecionada(e)}
        readOnlyMarcas={bloqueado}
        
        InputSelectCondicoesPagamentos={InputSelectActionPedido}
        labelSelectCondicoesPagamentos={"Condições de Pagamento"}
        optionsCondicoesPagamentos={dadosPagamentos.map((item) => {
          return {
            value: item.IDCONDICAOPAGAMENTO,
            label: item.DSCONDICAOPAG
          } 
        })}
        valueSelectCondicoesPagamentos={condicoesPagamentosSelecionado}
        onChangeSelectCondicoesPagamentos={(e) => setCondicoesPagamentosSelecionado(e)}
        readOnlyCondicoesPagamentos={bloqueado}

        InputFieldObsFornecedor={InputFieldPedido}
        labelInputFieldObsFornecedor={"Observação do Fornecedor - Max. 450 caracteres"}
        valueInputFieldObsFornecedor={obsFornecedor}
        onChangeInputFieldObsFornecedor={(e) => setObsFornecedor(e.target.value)}
        readOnlyObsFornecedor={bloqueado}

        InputFieldObsInterna={InputFieldPedido}
        labelInputFieldObsInterna={"Observação Interna - Max. 450 caracteres"}
        valueInputFieldObsInterna={obsInterna}
        onChangeInputFieldObsInternas={(e) => setObsInterna(e.target.value)}
        readOnlyObsInterna={bloqueado}

        InputSelectTipoPedido={InputSelectActionPedido}
        labelSelectTipoPedido={"Tipo de Pedido"}
        optionsTipoPedido={optionsTipoPedido}
        valueSelectTipoPedido={tipoPedidoSelecionado}
        onChangeSelectTipoPedido={(e) => setTipoPedidoSelecionado(e)}
        readOnlyTipoPedido={bloqueado}

        InputFieldVendedor={InputFieldPedido}
        labelInputFieldVendedor={"Vendedor"}
        valueInputFieldVendedor={vendedor}
        onChangeInputFieldVendedor={(e) => setVendedor(e.target.value)}
        readOnlyVendedor={bloqueado}

        InputFieldEmailVendedor={InputFieldPedido}
        labelInputFieldEmailVendedor={"Email do Vendedor"}
        valueInputFieldEmailVendedor={emailVendedor}
        onChangeInputFieldEmailVendedor={(e) => setEmailVendedor(e.target.value)}
        readOnlyEmailVendedor={bloqueado}

        InputFieldDescontoComponent1={InputFieldPedido}
        labelInputFieldDesconto1={"Desconto I(%)"}
        valueInputFieldDesconto1={desconto1}
        onChangeInputFieldDesconto1={(e) => setDesconto1(e.target.value)}
        readOnlyDesconto1={bloqueado}

        InputFieldDescontoComponent2={InputFieldPedido}
        labelInputFieldDesconto2={"Desconto II(%)"}
        valueInputFieldDesconto2={desconto2}
        onChangeInputFieldDesconto2={(e) => setDesconto2(e.target.value)}
        readOnlyDesconto2={bloqueado}

        InputFieldDescontoComponent3={InputFieldPedido}
        labelInputFieldDesconto3={"Desconto III(%)"}
        valueInputFieldDesconto3={desconto3}
        onChangeInputFieldDesconto3={(e) => setDesconto3(e.target.value)}
        readOnlyDesconto3={bloqueado}

        InputFieldTotalLiq={InputFieldPedido}
        labelInputFieldTotalLiq={"Total Liquido"}
        valueInputFieldTotalLiq={formatMoeda(totalLiq)}
        onChangeInputFieldTotalLiq={(e) => setTotalLiq(e.target.value)}
        readOnlyTotalLiq={true}

        InputFieldComissao={InputFieldPedido}
        labelInputFieldComissao={"Comissão (%)"}
        valueInputFieldComissao={comissao}
        onChangeInputFieldComissao={(e) => setComissao(e.target.value)}
        readOnlyComissao={bloqueado}

        InputTransportadora={InputFieldPedido}
        labelTransportadora={"Transportadora"}
        valueTransportadora={transportadoraSelecionada}
        onChangeTransportadora={(e) => setTransportadoraSelecionada(e.value)}
      

        InputFreteComponent={InputFieldPedido}
        labelFrete={"Tipo Frete"}
        valueFrete={freteSelecionado}
        onChangeFrete={(e) => setFreteSelecionado(e.value)}
     
       
        InputSelectTransportadora={InputSelectActionPedido}
        labelSelectTransportadora={"Transportadora"}
        optionsSelectTransportadora={dadosTransportador.map((item) => {
          return {
            value: item.IDTRANSPORTADORA,
            label: `${item.NUCNPJ} - ${item.NOFANTASIA}`
          }
        })}
        valueSelectTransportadora={transportadoraSelecionada}
        onChangeSelectTransportadora={(e) => setTransportadoraSelecionada(e)}
        readOnlyTransportadora={bloqueado}

        InputSelectFreteComponent={InputSelectActionPedido}
        labelSelectFrete={"Tipo Frete"}
        optionsFrete={optionsTipoFrete}
        valueSelectFrete={freteSelecionado}
        onChangeSelectFrete={(e) => setFreteSelecionado(e)}
        readOnlyFrete={bloqueado}

        Alerta={Alert}
        messageAlerta={pendenciasFornecedor}

        ButtonSearchComponent={ButtonTypeCompras}
        linkNomeSearch={"Incluir Itens"}
        onButtonClickSearch={handleIncluir}
        corSearch={"primary"}
        IconSearch={MdMenu}
        styleSearch={botoesVisiveis.incluir}
      
        ButtonTypeCadastro={ButtonTypeCompras}
        linkNome={"Salvar Cabeçalho Pedido"}
        onButtonClickCadastro={handleSalvarPedido}
        corCadastro={"info"}
        IconCadastro={FaRegSave}
        styleCadastro={botoesVisiveis.salvar}
        
        ButtonTypeCancelar={ButtonTypeCompras}
        linkCancelar={"Fechar Pedido"}
        onButtonClickCancelar={handleFecharPedido}
        corCancelar={"danger"}
        IconCancelar={FaListCheck}
        styleCancelar={botoesVisiveis.fechar}

        ButtonTypePedido={ButtonTypeCompras}
        linkPedido={"Novo Pedido"}
        onButtonClickPedido={handleNovoPedido}
        corPedido={"success"}
        IconPedido={MdOutlineEdit}
        stylePedido={botoesVisiveis.novoPedido}
        
        ButtonTypeTXT={ButtonTypeCompras}
        linkTXT={"Clonar Cabeçalho Pedido"}
        onButtonClickTXT={handleClonarCabecalhoPedido}
        corTXT={"warning"}
        IconTXT={MdOutlineCopyAll}
        styleTXT={botoesVisiveis.clonarCabecalho}

        ButtonTypeClonar={ButtonTypeCompras}
        linkClonar={"Clonar Pedido"}
        onButtonClickClonar={handleClonarPedido}
        corClonar={"secondary"}
        IconClonar={MdContentCopy}
        styleClonar={botoesVisiveis.clonar}

        // ButtonTypeRetornar={ButtonType}
        // linkRetornar={"Voltar"}
        // onButtonClickRetornar={handleReturn}
        // corRetornar={"danger"}
        // IconRetornar={MdOutlineKeyboardReturn}
        // styleRetornar
      />
      <ActionListaPedidos 
          dadosDetalhePedido={dadosDetalhePedido}
          setDadosDetalhePedido={setDadosDetalhePedido}
          dadosVisualizarPedido={dadosVisualizarPedido}
          setDadosVisualizarPedido={setDadosVisualizarPedido}
          setModalIncluirProdutoPedido={setModalIncluirProdutoPedido}
          usuarioLogado={usuarioLogado}
          optionsModulos={optionsModulos}
          dadosUltimosPedidos={dadosUltimosPedidos}
          checkboxIntermediario={checkboxIntermediario}
          idResumoPedido={idResumoPedido}
          setIdResumoPedido={setIdResumoPedido}
          pedidoParaItem={pedidoParaItem}
      />
    
      <ModalItemPedido
        modo={MODO_ITEM.CRIAR}
        show={modalIncluirProdutoPedido}
        onFechar={() => setModalIncluirProdutoPedido(false)}
        usuarioLogado={usuarioLogado}
        pedido={pedidoParaItem}
        onSalvo={setDadosDetalhePedido}
      />
    </Fragment>
  )
}
// 856