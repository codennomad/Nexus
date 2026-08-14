import { describe, it, expect } from 'vitest'
import { toCents } from '@/core/domain/money'
import type {
  WalletAccount,
  Transaction,
  Bill,
  Subscription,
  Installment,
  Investment,
  Category,
} from '@/core/domain'
import {
  computeDashboard,
  committedBalance,
  categoryTotals,
  biggestExpense,
  dailyFlow,
  type FinanceSnapshot,
} from '../calculations'

const now = new Date(2026, 2, 15, 12, 0, 0) // 15 Mar 2026

const categories: Category[] = [
  { id: 'c-market', name: 'Mercado', icon: 'market', color: '#0f0', kind: 'expense' },
  { id: 'c-rest', name: 'Restaurante', icon: 'restaurant', color: '#f00', kind: 'expense' },
  { id: 'c-salary', name: 'Salário', icon: 'salary', color: '#0ff', kind: 'income' },
]

const wallets: WalletAccount[] = [
  { id: 'w1', name: 'CC', kind: 'checking', balanceCents: toCents(1000), color: '#fff', includeInTotal: true, createdAt: '' },
  { id: 'w2', name: 'Caixinha', kind: 'savings', balanceCents: toCents(500), color: '#fff', includeInTotal: true, createdAt: '' },
  { id: 'w3', name: 'Escondida', kind: 'cash', balanceCents: toCents(999), color: '#fff', includeInTotal: false, createdAt: '' },
]

function tx(p: Partial<Transaction> & Pick<Transaction, 'type' | 'amountCents' | 'date' | 'categoryId'>): Transaction {
  return {
    id: Math.random().toString(36).slice(2),
    walletId: 'w1',
    method: 'pix',
    description: '',
    tags: [],
    createdAt: p.date,
    ...p,
  }
}

const transactions: Transaction[] = [
  tx({ type: 'income', amountCents: toCents(5000), date: '2026-03-05', categoryId: 'c-salary' }),
  tx({ type: 'expense', amountCents: toCents(300), date: '2026-03-06', categoryId: 'c-market' }),
  tx({ type: 'expense', amountCents: toCents(200), date: '2026-03-07', categoryId: 'c-market' }),
  tx({ type: 'expense', amountCents: toCents(450), date: '2026-03-08', categoryId: 'c-rest' }),
  // last month
  tx({ type: 'income', amountCents: toCents(5000), date: '2026-02-05', categoryId: 'c-salary' }),
  tx({ type: 'expense', amountCents: toCents(1000), date: '2026-02-10', categoryId: 'c-market' }),
]

const bills: Bill[] = [
  { id: 'b1', name: 'Aluguel', amountCents: toCents(1200), dueDay: 10, categoryId: 'c-market', status: 'pending', recurring: true, createdAt: '' },
  { id: 'b2', name: 'Água', amountCents: toCents(80), dueDay: 20, categoryId: 'c-market', status: 'paid', recurring: true, createdAt: '' },
]

const subscriptions: Subscription[] = [
  { id: 's1', name: 'Netflix', amountCents: toCents(45), cycle: 'monthly', nextChargeDate: '2026-04-10', startedAt: '2025-01-10', categoryId: 'c-rest', color: '#f00', createdAt: '' },
  { id: 's2', name: 'Anual', amountCents: toCents(120), cycle: 'yearly', nextChargeDate: '2026-12-01', startedAt: '2025-12-01', categoryId: 'c-rest', color: '#f00', createdAt: '' },
]

const installments: Installment[] = [
  { id: 'i1', description: 'Notebook', totalCents: toCents(1200), installments: 12, paidCount: 4, firstDate: '2025-11-15', categoryId: 'c-market', createdAt: '' },
]

const investments: Investment[] = [
  { id: 'v1', name: 'CDB', kind: 'cdb', investedCents: toCents(1000), currentCents: toCents(1100), createdAt: '' },
]

const snap: FinanceSnapshot = {
  wallets,
  transactions,
  bills,
  subscriptions,
  installments,
  investments,
  categories,
  now,
}

describe('committedBalance', () => {
  it('sums unpaid bills + one remaining installment parcel + monthly subs', () => {
    // unpaid bill 1200 + installment 1200/12=100 + subs (45 + 120/12=10) = 1355
    expect(committedBalance(bills, installments, subscriptions)).toBe(toCents(1355))
  })
})

describe('computeDashboard', () => {
  const m = computeDashboard(snap)

  it('sums only wallets flagged includeInTotal', () => {
    expect(m.saldoAtual).toBe(toCents(1500)) // 1000 + 500 (w3 excluded)
  })

  it('computes month income/expense/economy', () => {
    expect(m.receitasMes).toBe(toCents(5000))
    expect(m.despesasMes).toBe(toCents(950)) // 300+200+450
    expect(m.economiaMes).toBe(toCents(4050))
  })

  it('compares to previous month', () => {
    expect(m.despesasMesAnterior).toBe(toCents(1000))
    // 950 vs 1000 → -5%
    expect(Math.round(m.variacaoDespesaPct)).toBe(-5)
  })

  it('derives free cash = balance - committed', () => {
    expect(m.dinheiroLivre).toBe(m.saldoAtual - m.saldoComprometido)
  })

  it('picks the champion category by spend', () => {
    expect(m.categoriaCampea?.categoryId).toBe('c-market') // 500 > 450
  })

  it('totals investments and reserve', () => {
    expect(m.investimentos).toBe(toCents(1100))
    expect(m.reserva).toBe(toCents(500))
    expect(m.patrimonio).toBe(toCents(1500) + toCents(1100))
  })

  it('projects month-end spend from daily average', () => {
    // mediaDiaria = 950 / 15 dias; março tem 31 dias
    const expected = Math.round(toCents(950) / 15) * 31
    expect(m.previsaoDespesaMes).toBe(expected)
  })
})

describe('categoryTotals + biggestExpense', () => {
  it('ranks categories by expense total', () => {
    const cats = categoryTotals(transactions.filter((t) => t.date.startsWith('2026-03')), categories)
    expect(cats[0].categoryId).toBe('c-market')
    expect(cats[0].totalCents).toBe(toCents(500))
  })

  it('finds the single biggest expense', () => {
    const big = biggestExpense(transactions.filter((t) => t.date.startsWith('2026-03')))
    expect(big?.amountCents).toBe(toCents(450))
  })
})

describe('dailyFlow', () => {
  it('produces one entry per day of the month with net cashflow', () => {
    const flow = dailyFlow(transactions, now)
    expect(flow).toHaveLength(31)
    const d5 = flow.find((f) => f.date === '2026-03-05')!
    expect(d5.income).toBe(toCents(5000))
    expect(d5.net).toBe(toCents(5000))
    const d8 = flow.find((f) => f.date === '2026-03-08')!
    expect(d8.expense).toBe(toCents(450))
    expect(d8.net).toBe(toCents(-450))
  })
})
