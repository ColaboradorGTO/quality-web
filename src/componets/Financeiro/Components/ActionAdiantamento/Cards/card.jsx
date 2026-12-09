import { useState } from "react"
import { FaCheckDouble, FaClock, FaBan, FaMoneyBillWave, FaCalendarDay, FaCalendarWeek, FaCalendarDays, FaCalendarXmark, FaFileSignature } from "react-icons/fa6"
import { formatMoeda } from "../../../../../utils/formatMoeda"

// ---- Previsões de pagamento (por DTPAGAMENTO) ----
// Não entram na previsão os adiantamentos já pagos ou reprovados
const STATUS_FORA_PREVISAO = ['PAGO', 'REPROVADO', 'PAGAMENTO RECUSADO']

const isoLocal = (d) => {
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mm}-${dd}`
}

const periodoHoje = () => {
    const hoje = isoLocal(new Date())
    return [hoje, hoje]
}

// Semana de segunda a domingo
const periodoSemana = () => {
    const hoje = new Date()
    const diaSemana = (hoje.getDay() + 6) % 7 // segunda = 0
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - diaSemana)
    const fim = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 6)
    return [isoLocal(inicio), isoLocal(fim)]
}

const periodoMes = () => {
    const hoje = new Date()
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
    return [isoLocal(inicio), isoLocal(fim)]
}

const previsaoNoPeriodo = (getPeriodo) => (item) => {
    if (!item.DTPAGAMENTO) return false
    if (STATUS_FORA_PREVISAO.includes(item.STATUS) || STATUS_FORA_PREVISAO.includes(item.STATUSPAGAMENTO)) return false
    const data = String(item.DTPAGAMENTO).substring(0, 10)
    const [inicio, fim] = getPeriodo()
    return data >= inicio && data <= fim
}

// Status Final: STATIVO 'False' = FINALIZADO (mesma regra da tabela)
const isFinalizado = (item) => String(item.STATIVO).toLowerCase() === 'false'

// Pagamento em atraso: só adiantamentos ABERTOS, com data de pagamento já passada e ainda não pagos
const pagamentoEmAtraso = (item) => {
    if (isFinalizado(item)) return false
    if (!item.DTPAGAMENTO) return false
    if (STATUS_FORA_PREVISAO.includes(item.STATUS) || STATUS_FORA_PREVISAO.includes(item.STATUSPAGAMENTO)) return false
    return String(item.DTPAGAMENTO).substring(0, 10) < isoLocal(new Date())
}

const valorItem = (item) => {
    const v = Number(item.VRSOLICITADO)
    return Number.isFinite(v) ? v : 0
}

const CARDS = [
    { title: 'AGUARDANDO FINANCEIRO', label: 'Aguardando Financeiro', cor: '#886ab5', Icon: FaMoneyBillWave },
    { title: 'AUTORIZADO', label: 'Autorizado', cor: '#4de5d5', Icon: FaCheckDouble },
    { title: 'PAGO', label: 'PAGO', cor: '#4de5d5', Icon: FaCheckDouble, campo: 'STATUSPAGAMENTO' },
    { title: 'PENDENTE', label: 'Aguardando comprovante', cor: '#ffc241', Icon: FaClock, campo: 'STATUSPAGAMENTO' },
    { title: 'REPROVADO', label: 'Pagamento Recusado', cor: 'black', Icon: FaMoneyBillWave, campo: 'STATUSPAGAMENTO' },
    { title: 'COMPROVANTE ANEXADO', label: 'Comprovante Anexado', cor: 'blue', Icon: FaClock },
    // { title: 'PAGO', label: 'Pago', cor: '#fd3995', Icon: FaBan },
    { title: 'AGUARDANDO NOTA FISCAL', label: 'Aguardando Nota Fiscal', cor: '#567ebb', Icon: FaMoneyBillWave, inclui: ['COMPROVANTE ANEXADO'] },
    { title: 'NOTA FISCAL EM ATRASO', label: 'Nota Fiscal Em Atraso', cor: '#FB0C06', Icon: FaMoneyBillWave },
    { title: 'NOTA FISCAL ANEXADA', label: 'Nota Fiscal Anexada', cor: '#4de5d5', Icon: FaCheckDouble },
    { title: 'TERMO ASSINADO', label: 'Termo Assinado', cor: '#009688', Icon: FaFileSignature, filtro: (item) => String(item.ANEXONOTAFISCAL || '').trim().toUpperCase() === 'TERMO ASSINADO' },
    { title: 'PREVISÃO HOJE', label: 'Previsão Hoje', cor: '#2196F3', Icon: FaCalendarDay, filtro: previsaoNoPeriodo(periodoHoje) },
    { title: 'PREVISÃO SEMANA', label: 'Previsão Semana', cor: '#3F51B5', Icon: FaCalendarWeek, filtro: previsaoNoPeriodo(periodoSemana) },
    { title: 'PREVISÃO MÊS', label: 'Previsão Mês', cor: '#673AB7', Icon: FaCalendarDays, filtro: previsaoNoPeriodo(periodoMes) },
    { title: 'PAGAMENTO EM ATRASO', label: 'Pagamento em Atraso', cor: '#D32F2F', Icon: FaCalendarXmark, filtro: pagamentoEmAtraso },
]

const pertenceAoCard = (item, { title, campo = 'STATUS', inclui = [], filtro }) =>
    filtro ? filtro(item) : (item[campo] === title || inclui.includes(item[campo]))

// Filtra localmente os dados já carregados, com a mesma regra usada na contagem dos cards
export const filtrarPorCard = (dados = [], status) => {
    if (!status) return dados
    const card = CARDS.find(c => c.title === status)
    if (!card) return dados
    return dados.filter(item => pertenceAoCard(item, card))
}

const resumirPorStatus = (dados) => {
    const resumo = {}
    CARDS.forEach(c => { resumo[c.title] = { total: 0, valorTotal: 0, departamentos: {} } })
    dados.forEach(item => {
        const dep = item.DEPARTAMENTO || 'Sem departamento'
        const valor = valorItem(item)
        CARDS.forEach((card) => {
            const { title } = card
            if (!pertenceAoCard(item, card)) return
            const r = resumo[title]
            r.total++
            r.valorTotal += valor
            const d = r.departamentos[dep] || (r.departamentos[dep] = { qtd: 0, valor: 0 })
            d.qtd++
            d.valor += valor
        })
    })
    return resumo
}

export const Cards = ({ dados = [], statusSelecionado, onClickCard }) => {
    const [hover, setHover] = useState(null)
    const resumo = resumirPorStatus(dados)

    return (
        <div>
           
            <div className="row">
                {CARDS.map(({ title, label, cor, Icon }) => {
                    const ativo = hover === title || statusSelecionado === title
                    const { total, valorTotal, departamentos } = resumo[title]
                    return (
                        <div key={title} className="col-sm-6 col-xl-3 mb-3">
                            <div
                                role="button"
                                title={title}
                                onClick={() => onClickCard(title)}
                                onMouseEnter={() => setHover(title)}
                                onMouseLeave={() => setHover(null)}
                                style={{
                                    cursor: 'pointer',
                                    height: '100%',
                                    backgroundColor: ativo ? cor : '#f0f2f5',
                                    color: ativo ? '#fff' : '#333',
                                    border: `solid 1px ${cor}`,
                                    transform: ativo ? 'translateY(-4px)' : 'none',
                                    boxShadow: ativo ? '0 6px 14px rgba(0,0,0,.25)' : 'none',
                                    transition: 'all .2s ease',
                                    position: 'relative',
                                    overflow: 'hidden',
                                }}
                            >
                                <header style={{ backgroundColor: cor, color: '#fff', padding: '0 .5rem' }}>
                                    <h3 style={{ textAlign: 'center', margin: 0 }}>{title}</h3>
                                </header>
                                <div className="p-3 position-relative">
                                    <h3 className="display-4 d-block l-h-n m-0 fw-500" style={{ color: ativo ? '#fff' : cor }}>
                                        {total}
                                        <small className="m-0 l-h-n" style={{ color: 'inherit' }}> {label}</small>
                                    </h3>
                                    <div className="fw-700 mt-1" style={{ fontSize: '1.1rem', position: 'relative', zIndex: 1 }}>
                                        Total: {formatMoeda(valorTotal)}
                                    </div>
                                    <ul className="list-unstyled m-0 mt-2" style={{ fontSize: '.85rem', position: 'relative', zIndex: 1 }}>
                                        {Object.entries(departamentos).map(([dep, { qtd, valor }]) => (
                                            <li key={dep}>{dep}: <strong>{qtd} - {formatMoeda(valor)}</strong></li>
                                        ))}
                                    </ul>
                                    <Icon size={90} style={{ position: 'absolute', right: 8, bottom: 8, opacity: .15 }} />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
