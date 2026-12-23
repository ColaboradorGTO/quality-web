import * as yup from "yup";
export const schema = yup.object({
    valorPagamentoDigitado: yup.string()
        .required("Valor do Pagamento é obrigatório"),

    dataPagamentoSelecionada: yup.string()
        .required("Data do Pagamento é obrigatória"),

    // Data fim da prestação de contas (DTFIMSOLICITACAO): obrigatória quando o status do pagamento é PAGO
    dataFimPrestacaoSelecionada: yup.string()
        .nullable()
        .test(
            'obrigatoria-quando-pago',
            'Data Fim da Prestação de contas é obrigatória',
            function (value) {
                const status = this.parent.statusPagamentoSelecionada?.value;
                return status !== 'PAGO' || !!value;
            }
        )
        .test(
            'posterior-ao-pagamento',
            'A Data Fim da Prestação de contas não pode ser anterior à Data do Pagamento',
            function (value) {
                const dataPagamento = this.parent.dataPagamentoSelecionada;
                return !value || !dataPagamento || value >= dataPagamento;
            }
        ),

    statusPagamentoSelecionada: yup.object()
        .nullable()
        .required("Status de Pagamento é obrigatória")
        .typeError("Status de Pagamento é obrigatória"),

    anexoComprovanteAnexado: yup.string(),

    // observacaoDigitada: yup.string(),
})
