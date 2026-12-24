import { Fragment, useState } from "react"
import { ButtonType } from "../../../../Buttons/ButtonType";
import { MdContentCopy, MdMenu, MdOutlineCheck, MdOutlineCopyAll, MdOutlineKeyboardReturn, MdOutlinePayment, MdOutlinePictureAsPdf, MdOutlineVisibility } from "react-icons/md";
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
import { Alert } from "../../../../Inputs/alert";
import { ActionPesquisaNovoPedido } from "../../ActionNovoPedido/actionPesquisaNovoPedido";
 
export const ActionVisualizarPedido = ({
  usuarioLogado,
  optionsModulos,
  dadosVisualizarPedido,
  dadosDetalhePedido,
  actionVisualizarPedido,
  setActionVisualizarPedido,
  setActionEditarPedido,
  actionHome,
  setActionHome
}) => {

  const {
    marcaSelecionada, setMarcaSelecionada,
    fornecedorSelecionado, setFornecedorSelecionado,
    compradorSelecionado, setCompradorSelecionado,
    fiscalSelecionado, setFiscalSelecionado,
    enviarSelecionado, setEnviarSelecionado,
    condicoesPagamentosSelecionado, setCondicoesPagamentosSelecionado,
    obsFornecedor, setObsFornecedor,
    obsInterna, setObsInterna,
    tipoPedidoSelecionado, setTipoPedidoSelecionado,
    vendedor, setVendedor,
    emailVendedor, setEmailVendedor,
    desconto1, setDesconto1,
    desconto2, setDesconto2,
    desconto3, setDesconto3,
    totalLiq, setTotalLiq,
    comissao, setComissao,
    totalBruto,
    qtdProdutos,
    transportadoraSelecionada, setTransportadoraSelecionada,
    freteSelecionado, setFreteSelecionado,
    dataPedido, setDataPedido,
    dataPrevisaoEntrega, setDataPrevisaoEntrega,
    checked, setChecked,
    checkboxIntermediario, setCheckboxIntermediario,
    camposHabilitados,
    tituloSubheader,
    botoesVisiveis,
    setModalIncluirProdutoPedido,
    actionPesquisarNovoPedido, setActionPesquisarNovoPedido,
    verificaDadosDoFornecedorSelecionado,
    pendenciasFornecedor,
    dadosFornecedores,
    dadosComprador,
    dadosMarcas,
    dadosPagamentos,
    dadosTransportador,
    dadosPedido,
    dadosDetalhe,
    setDadosDetalhe,
    handleIncluir,
    handleSalvarPedido,
    handleClonarPedido,
    handleFecharPedido,
    handleClonarCabecalhoPedido
  } = usePedidoCompras({ usuarioLogado, optionsModulos, dadosVisualizarPedido, dadosDetalhePedido });

  const [actionVisualizandoNovoPedido, setActionVisualizandoNovoPedido] = useState(true);
  // campos, botões, travas, título e checkbox vêm do hook (legado: retornoVisualizarPedido)

  const handleNovoPedido = () => {
    setActionVisualizandoNovoPedido(false);
    setActionPesquisarNovoPedido(true);
  }

  const handleReturn = () => {
    setActionHome(true)
    setActionVisualizarPedido(false)
    setActionEditarPedido(false)
  }
  

  return (

    <Fragment>
      {actionVisualizandoNovoPedido && (
        <>
          <ActionMainNovoPedido
            lBinkComponentAnterior={["Home"]}
            linkComponent={["Novo Pedido"]}
            subTitle={tituloSubheader}
        
            cardVendas={true}
            valorVendas={formatMoeda(totalBruto)}
            nomeVendas="Valor Bruto Pedido"
            IconVendas={MdOutlinePayment}
            iconSize={100}
            iconColor={"#fff"}
      
            cardTicketMedio={true}
            valorTicketMedio={formatMoeda(totalLiq)}
            nomeTicketMedio="Valor Líquido Pedido"
            IconTicketMedio={MdOutlinePayment}
      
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
            readOnlyFornecedor={!camposHabilitados}

            InputFieldDTInicioComponent={InputFieldPedido}
            labelInputDTInicio={"Data Pedido"}
            valueInputFieldDTInicio={dataPedido}
            onChangeInputFieldDTInicio={(e) => setDataPedido(e.target.value)}
            readOnlyDTInicio={!camposHabilitados}
          

            InputFieldDTFimComponent={InputFieldPedido}
            labelInputDTFim={"Data Entrega"}
            valueInputFieldDTFim={dataPrevisaoEntrega}
            onChangeInputFieldDTFim={(e) => setDataPrevisaoEntrega(e.target.value)}
            readOnlyDTFim={!camposHabilitados}
            
            InputSelectFiscalComponent={InputSelectActionPedido}
            labelSelectFiscal={"Tipo Fiscal"}
            optionsFiscal={optionsFiscal}
            valueSelectFiscal={fiscalSelecionado}
            onChangeSelectFiscal={(e) => setFiscalSelecionado(e)}
            readOnlyFiscal={!camposHabilitados}

            InputSelectEnviarComponent={InputSelectActionPedido}
            labelSelectEnviar={"Enviar"}
            optionsSelectEnviar={optionsEnviar}
            valueSelectEnviar={enviarSelecionado}
            onChangeSelectEnviar={(e) => setEnviarSelecionado(e)}
            readOnlyEnviar={!camposHabilitados}

            InputSelectCompradorComponent={InputSelectActionPedido}
            labelSelectComprador={"Comprador"}
            optionsCompradores={dadosComprador.map((item) => {
              return {
                value: item.IDFUNCIONARIO,
                label: item.NOFUNCIONARIO
              }
            })}
            valueSelectComprador={compradorSelecionado}
            onChangeSelectComprador  ={(e) => setCompradorSelecionado(e)}
            readOnlyComprador={!camposHabilitados}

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
            readOnlyMarcas={!camposHabilitados}
            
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
            readOnlyCondicoesPagamentos={!camposHabilitados}
            
            InputFieldObsFornecedor={InputFieldPedido}
            labelInputFieldObsFornecedor={"Observação do Fornecedor - Max. 450 caracteres"}
            valueInputFieldObsFornecedor={obsFornecedor}
            onChangeInputFieldObsFornecedor={(e) => setObsFornecedor(e.target.value)}
            readOnlyObsFornecedor={!camposHabilitados}

            InputFieldObsInterna={InputFieldPedido}
            labelInputFieldObsInterna={"Observação Interna - Max. 450 caracteres"}
            valueInputFieldObsInterna={obsInterna}
            onChangeInputFieldObsInternas={(e) => setObsInterna(e.target.value)}
            readOnlyObsInterna={!camposHabilitados}
          
            InputSelectTipoPedido={InputSelectActionPedido}
            labelSelectTipoPedido={"Tipo de Pedido"}
            optionsTipoPedido={optionsTipoPedido}
            valueSelectTipoPedido={tipoPedidoSelecionado}
            onChangeSelectTipoPedido={(e) => setTipoPedidoSelecionado(e)}
            readOnlyTipoPedido={!camposHabilitados}

            InputFieldVendedor={InputFieldPedido}
            labelInputFieldVendedor={"Vendedor"}
            valueInputFieldVendedor={vendedor}
            onChangeInputFieldVendedor={(e) => setVendedor(e.target.value)}
            readOnlyVendedor={!camposHabilitados}

            InputFieldEmailVendedor={InputFieldPedido}
            labelInputFieldEmailVendedor={"Email do Vendedor"}
            valueInputFieldEmailVendedor={emailVendedor}
            onChangeInputFieldEmailVendedor={(e) => setEmailVendedor(e.target.value)}
            readOnlyEmailVendedor={!camposHabilitados}

            InputFieldDescontoComponent1={InputFieldPedido}
            labelInputFieldDesconto1={"Desconto I(%)"}
            valueInputFieldDesconto1={desconto1}
            onChangeInputFieldDesconto1={(e) => setDesconto1(e.target.value)}
            readOnlyDesconto1={!camposHabilitados}

            InputFieldDescontoComponent2={InputFieldPedido}
            labelInputFieldDesconto2={"Desconto II(%)"}
            valueInputFieldDesconto2={desconto2}
            onChangeInputFieldDesconto2={(e) => setDesconto2(e.target.value)}
            readOnlyDesconto2={!camposHabilitados}

            InputFieldDescontoComponent3={InputFieldPedido}
            labelInputFieldDesconto3={"Desconto III(%)"}
            valueInputFieldDesconto3={desconto3}
            onChangeInputFieldDesconto3={(e) => setDesconto3(e.target.value)}
            readOnlyDesconto3={!camposHabilitados}

            InputFieldTotalLiq={InputFieldPedido}
            labelInputFieldTotalLiq={"Total Liquido"}
            valueInputFieldTotalLiq={formatMoeda(totalLiq)}
            onChangeInputFieldTotalLiq={(e) => setTotalLiq(e.target.value)}
            readOnlyTotalLiq={!camposHabilitados}

            InputFieldComissao={InputFieldPedido}
            labelInputFieldComissao={"Comissão (%)"}
            valueInputFieldComissao={comissao}
            onChangeInputFieldComissao={(e) => setComissao(e.target.value)}
            readOnlyComissao={!camposHabilitados}

            InputTransportadora={InputFieldPedido}
            labelTransportadora={"Transportadora"}
            valueTransportadora={transportadoraSelecionada}
            onChangeTransportadora={(e) => setTransportadoraSelecionada(e.value)}
            readOnlyTransportadora={!camposHabilitados}

            InputFreteComponent={InputFieldPedido}
            labelFrete={"Tipo Frete"}
            valueFrete={freteSelecionado}
            onChangeFrete={(e) => setFreteSelecionado(e.value)}
            readOnlyFrete={!camposHabilitados}
          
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

            InputSelectFreteComponent={InputSelectActionPedido}
            labelSelectFrete={"Tipo Frete"}
            optionsFrete={optionsTipoFrete}
            valueSelectFrete={freteSelecionado}
            onChangeSelectFrete={(e) => setFreteSelecionado(e)}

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
            onButtonClickCadastro={() => handleSalvarPedido()}
            // onButtonClickCadastro={() => {clonarCabecalho()}
            corCadastro={"info"}
            IconCadastro={MdOutlineCheck}
            styleCadastro={botoesVisiveis.salvar}
            
            ButtonTypeCancelar={ButtonTypeCompras}
            linkCancelar={"Fechar Pedido"}
            onButtonClickCancelar={handleFecharPedido}
            corCancelar={"danger"}
            IconCancelar={MdOutlineVisibility}
            styleCancelar={botoesVisiveis.fechar}

            ButtonTypePedido={ButtonTypeCompras}
            linkPedido={"Novo Pedido"}
            onButtonClickPedido={() => handleNovoPedido()}
            corPedido={"success"}
            IconPedido={MdOutlinePictureAsPdf}
            stylePedido={botoesVisiveis.novoPedido}
            
            ButtonTypeTXT={ButtonTypeCompras}
            linkTXT={"Clonar Cabeçalho Pedido"}
            onButtonClickTXT={() =>  handleClonarCabecalhoPedido()}
            corTXT={"warning"}
            IconTXT={MdOutlineCopyAll}
            styleTXT={botoesVisiveis.clonarCabecalho}

            ButtonTypeClonar={ButtonTypeCompras}
            linkClonar={"Clonar Pedido"}
            onButtonClickClonar={handleClonarPedido}
            corClonar={"secondary"}
            IconClonar={MdContentCopy}
            styleClonar={botoesVisiveis.clonar}

            ButtonTypeRetornar={ButtonType}
            linkRetornar={"Voltar"}
            onButtonClickRetornar={handleReturn}
            corRetornar={"danger"}
            IconRetornar={MdOutlineKeyboardReturn}
            // styleRetornar
          />
          <ActionListaPedidos 
              dadosDetalhePedido={dadosDetalhe}
              dadosVisualizarPedido={dadosPedido}
              setModalIncluirProdutoPedido={setModalIncluirProdutoPedido}
              usuarioLogado={usuarioLogado}
              optionsModulos={optionsModulos}
              pedidoParaItem={{
                idPedido: dadosPedido?.[0]?.IDPEDIDO,
                tipoPedido: tipoPedidoSelecionado?.value,
                nomeMarca: marcaSelecionada?.label,
                idFornecedor: fornecedorSelecionado?.value,
                porIntermediario: Boolean(checkboxIntermediario?.checked ?? checked),
                stReposicaoPedido: dadosDetalhe?.[0]?.STREPOSICAO || ''
              }}
              onItemSalvo={setDadosDetalhe}
          />
        </>
      )}
    
        {actionPesquisarNovoPedido && (

          <ActionPesquisaNovoPedido 
            usuarioLogado={usuarioLogado}
            dadosVisualizarPedido={dadosVisualizarPedido} 
            dadosDetalhePedido={dadosDetalhePedido}
          />
        )}
    </Fragment>
  )
}