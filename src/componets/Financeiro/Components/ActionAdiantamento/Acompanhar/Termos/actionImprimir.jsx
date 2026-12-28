import { Fragment, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { formatMoeda } from "../../../../../../utils/formatMoeda";
import { mascaraCNPJ } from "../../../../../../utils/mascaraCNPJ";
import { dataFormatada } from "../../../../../../utils/dataFormatada";
import Modal from 'react-bootstrap/Modal';
import { FooterModal } from "../../../../../Modais/FooterModal/footerModal";
import { ButtonTypeModal } from "../../../../../Buttons/ButtonTypeModal";
import { HeaderModal } from "../../../../../Modais/HeaderModal/HeaderModal";
import { useAssinar } from "../../../../../ProvisaoFinanceira/ActionAdiantamento/Solicitar/hooks/useAssinar";


export const ActionImprimir = ({ dadosDetalheAdiantamento, optionsModulos, usuarioLogado, handleClick, handleClose, show }) => {
    const dataTableRef = useRef();
    const handlePrint = useReactToPrint({
        content: () => dataTableRef.current,
        documentTitle: 'Termo de Responsabilidade',
    });
    const status =  dadosDetalheAdiantamento[0]?.ANEXONOTAFISCAL == 'TERMO ASSINADO' ? true : false;
    const dados = dadosDetalheAdiantamento[0];

    const {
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
        onSubmit
    } = useAssinar({ dadosDetalheAdiantamento, handleClose, optionsModulos, usuarioLogado, handleClick });
    
    const handleBaixarPDF = async () => {
        const elemento = dataTableRef.current;
        if (!elemento) return;

        const canvas = await html2canvas(elemento, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const margem = 10;
        const larguraPagina = pdf.internal.pageSize.getWidth();
        const alturaPagina = pdf.internal.pageSize.getHeight();
        const larguraImg = larguraPagina - margem * 2;
        const alturaImg = (canvas.height * larguraImg) / canvas.width;
        const alturaUtil = alturaPagina - margem * 2;

        // Primeira página e, se o conteúdo for maior que uma página A4, as seguintes
        let posicao = margem;
        let alturaRestante = alturaImg;
        pdf.addImage(imgData, "PNG", margem, posicao, larguraImg, alturaImg);
        alturaRestante -= alturaUtil;

        while (alturaRestante > 0) {
            posicao -= alturaUtil;
            pdf.addPage();
            pdf.addImage(imgData, "PNG", margem, posicao, larguraImg, alturaImg);
            alturaRestante -= alturaUtil;
        }

        pdf.save("Termo_de_Responsabilidade.pdf");
    };

    const estiloTitulo = { marginTop: "15px", marginBottom: "5px", fontSize: '22px' };
    const estiloLinha = { margin: "0px 0px 4px 0px", fontSize: '16px' };
    const stiloHR = {
        border: '1px solid', 
        width: '400px',     
    }; 

    return (
        <Fragment>
            <Modal
                show={show}
                onHide={handleClose}
                enforceFocus={false}
                size="xl"
                className="modal fade"
                tabIndex={-1}
                role="dialog"
                aria-hidden="true"
            >
                <HeaderModal
                    title={"TERMO DE RESPONSABILIDADE"}
                    subTitle={"TERMO DE RESPONSABILIDADE"}
                    handleClose={handleClose}
                />

                <Modal.Body>

                    <div ref={dataTableRef} style={{ padding: "20px", color: "#000" }}>

                        <h3 style={{ textAlign: "center", marginBottom: "15px", fontWeight: '800' }}>
                            TERMO DE RESPONSABILIDADE E DECLARAÇÃO DE CIÊNCIA <br /> PENDÊNCIA DE DOCUMENTAÇÃO FISCAL
                        </h3>

                        <h4 style={estiloTitulo}>Solicitante</h4>
                        <hr style={{ marginTop: "0px" }} />
                        <p style={estiloLinha}><b>Nome e Matrícula:</b> {dadosDetalheAdiantamento[0]?.NOMESOLICITANTE || ""} - {dadosDetalheAdiantamento[0]?.MATRICULASOLICITANTE || ""}</p>
                         <p style={estiloLinha}><b>Departamento:</b> {dados?.DEPARTAMENTO}</p>
                        <p style={estiloLinha}><b>Data:</b> {dataFormatada(dados?.DATACRIACAO)}</p>

                        <h4 style={estiloTitulo}>Filial a ser Faturada</h4>
                        <hr style={{ marginTop: "0px" }} />
                        <p style={estiloLinha}><b>Filial a ser faturada (GTO):</b> {empresaSelecionada?.label}</p>
                        <p style={estiloLinha}><b>CNPJ a ser faturado:</b> {mascaraCNPJ(cnpj)}</p>
                        <p style={estiloLinha}><b>Razão Social:</b> {razaoSocial}</p>

                        <h4 style={estiloTitulo}>Dados do Beneficiário</h4>
                        <hr style={{ marginTop: "0px" }} />
                        <p style={estiloLinha}><b>Tipo de Beneficiário:</b> {tipoBeneficiario?.label}</p>
                        <p style={estiloLinha}><b>CNPJ:</b> {cnpjFaturado}</p>
                        <p style={estiloLinha}><b>Razão Social:</b> {razaoSocialFaturamento}</p>
                        <p style={estiloLinha}><b>CPF:</b> {cpfBeneficiario}</p>
                        <p style={estiloLinha}><b>Nome Completo:</b> {nomeBeneficiario}</p>
                        <p style={estiloLinha}><b>RG / Identidade:</b> {rgBeneficiario}</p>
                        <p style={estiloLinha}><b>Data de Nascimento:</b> {dataFormatada(dtNascimentoBeneficiario)}</p>
                        <p style={estiloLinha}><b>Telefone:</b> {telefoneBeneficiario}</p>
                        <p style={estiloLinha}><b>E-mail:</b> {emailBeneficiario}</p>
                        <p style={estiloLinha}><b>CEP:</b> {cepBeneficiario}</p>
                        <p style={estiloLinha}><b>Endereço:</b> {enderecoBeneficiario}</p>

                        <h4 style={estiloTitulo}>Dados do Pagamento</h4>
                        <hr style={{ marginTop: "0px" }} />
                        <p style={estiloLinha}><b>Tipo de Despesa:</b> {tipoDespesa?.label}</p>
                        <p style={estiloLinha}><b>Nome do Beneficiário:</b> {nomeFavorecido}</p>
                        <p style={estiloLinha}><b>Forma de Pagamento:</b> {formaPagamento?.label}</p>
                        <p style={estiloLinha}><b>Data para Pagamento:</b> {dataFormatada(dtPagamento)}</p>
                        <p style={estiloLinha}><b>Chave PIX:</b> {chavePix}</p>
                        <p style={estiloLinha}><b>Banco:</b> {banco?.label}</p>
                        <p style={estiloLinha}><b>Agência:</b> {agencia}</p>
                        <p style={estiloLinha}><b>Conta:</b> {conta}</p>
                        <p style={estiloLinha}><b>Dígito da Conta:</b> {digitoConta}</p>
                        <p style={estiloLinha}><b>Valor a ser Pago:</b> {formatMoeda(vrAdiantamento)}</p>
                        <p style={estiloLinha}><b>Unidade de Negócio:</b> {unidadeNegocio}</p>
                        <p style={estiloLinha}><b>Centro de Custo:</b> {centroCusto}</p>
                        <p style={estiloLinha}><b>Descrição do Produto ou Serviço:</b> {descricao}</p>
                        <p style={estiloLinha}><b>Possui Nota Fiscal:</b> {possuiNota?.label}</p>
                        <p style={estiloLinha}><b>Orçamento / Proposta:</b> {proposta}</p> 

                        <div style={{marginBottom: "20px", marginTop: "20px"}}>
                            <p style={estiloLinha}>
                                1. DA DECLARAÇÃO DE RESPONSABILIDADE
                            </p>
                            <p>
                                Eu, acima identificado(a), na qualidade de solicitante do pagamento, declaro, para os devidos <br/> fins, que não realizei a prestação de contas mediante a entrega da nota fiscal correspondente <br/> à despesa acima identificada. <br/>

                            </p>
                            <p>
                                Reconheço que é de minha responsabilidade providenciar, acompanhar e garantir a entrega da documentação fiscal obrigatória referente aos pagamentos por mim solicitados, observando os procedimentos, prazos e normas internas estabelecidos pela empresa.
                            </p>
                            <p>

                                Assumo integral responsabilidade, nos limites da legislação vigente, pelas consequências fiscais, financeiras, contábeis e administrativas decorrentes da não apresentação da nota fiscal, quando resultantes de ação ou omissão de minha responsabilidade, incluindo eventuais:
                            </p>
                            <ul>
                                <li>
                                    - Multas, juros e penalidades fiscais;
                                </li>
                                <li>
                                    - Prejuízos financeiros ocasionados à empresa;
                                </li>
                                <li>
                                    - Perda de créditos e benefícios tributários;
                                </li>
                                <li>
                                    - Irregularidades contábeis e fiscais;
                                </li>
                                <li>
                                    - Apontamentos em auditorias internas ou externas;
                                </li>
                                <li>
                                    - Custos decorrentes da regularização da pendência documental.
                                </li>

                            </ul>

                        </div>

                        <div style={{paddingTop: '20px'}}>

                            <p style={estiloLinha}>
                                2. DA DECLARAÇÃO DE CIÊNCIA E CONFORMIDADE FISCAL E FINANCEIRA
                            </p>

                            <p>
                                Declaro estar plenamente ciente de que todos os procedimentos financeiros realizados pela empresa devem, obrigatoriamente, atender aos requisitos de conformidade fiscal, financeira e contábil, bem como à legislação vigente e às políticas e normas internas da organização.
                            </p>
                            <p>
                                Reconheço que a nota fiscal constitui documento essencial para a comprovação da despesa, a regularidade das operações financeiras, a correta escrituração contábil e o cumprimento das obrigações tributárias da empresa.
                            </p>
                            <p>

                                Declaro, ainda, estar ciente de que a efetivação de um pagamento não me isenta da obrigação de apresentar a respectiva documentação fiscal, tampouco caracteriza a conclusão da prestação de contas.
                            </p>
                        </div>

                        <div>
                            <p style={estiloLinha}>
                                3. DO COMPROMISSO DE REGULARIZAÇÃO
                            </p>

                            <p>
                                Comprometo-me a adotar todas as providências necessárias para a obtenção e entrega da nota fiscal pendente, bem como a prestar os esclarecimentos solicitados pelos departamentos responsáveis.
                            </p>

                            <p>
                                Estou ciente de que o descumprimento dessa obrigação poderá resultar na adoção de medidas administrativas e disciplinares cabíveis, bem como na eventual responsabilização pelos prejuízos comprovadamente causados à empresa, respeitados os limites legais aplicáveis.
                            </p>
                        </div>

                        <div>
                            <p style={estiloLinha}>
                                4. DAS DISPOSIÇÕES FINAIS
                            </p>

                            <p>
                                A assinatura deste termo não substitui a apresentação da nota fiscal, não regulariza a pendência existente e não exime o solicitante da obrigação de concluir a prestação de contas.
                            </p>

                            <p>
                                Declaro que li, compreendi e estou de pleno acordo com as disposições deste termo, assumindo a responsabilidade que me compete pela ausência da documentação fiscal obrigatória e pelas consequências decorrentes de seu descumprimento.
                            </p>
                            <p>
                                Por ser expressão da verdade e de minha ciência, firmo o presente instrumento.
                            </p>
                        </div>


                        <footer style={{ marginTop: "40px", fontSize: "16px" }}>
                            <p style={{ marginBottom: "60px" }}>
                                <b>Local:</b> Brasília
                                <span style={{ marginLeft: "40px" }}>
                                    <b>Data:</b> {new Date().toLocaleDateString("pt-BR")}
                                </span>
                            </p>

                            <div style={{ textAlign: "center" }}>
                                <p style={{ margin: 0, padding: 0 }}>{dadosDetalheAdiantamento[0]?.NOMESOLICITANTE || ""}</p>
                                
                                <hr style={stiloHR} />
                                <p style={{ margin: 0 }}>Assinatura do Solicitante</p>
                            </div>
                        </footer>


                    </div>
                </Modal.Body>
                <FooterModal
                    ButtonTypeFechar={ButtonTypeModal}
                    onClickButtonFechar={handleBaixarPDF}
                    textButtonFechar={"Baixar PDF"}
                    corFechar={"success"}

                    ButtonTypeConfirmar={ButtonTypeModal}
                    onClickButtonConfirmar={handleClose}
                    textButtonConfirmar={"Fechar"}
                    corConfirmar={"secondary"}

                    ButtonTypeCadastrar={ButtonTypeModal}
                    onClickButtonCadastrar={handlePrint}
                    textButtonCadastrar={"Imprimir"}
                    corCadastrar={"primary"}
                />
            </Modal>
        </Fragment>
    );
};
