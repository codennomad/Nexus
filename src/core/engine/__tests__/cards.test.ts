import { describe, it, expect } from 'vitest'
import { toCents } from '@/core/domain/money'
import type { CreditCard, Transaction, Installment } from '@/core/domain'
import { cardSummary } from '../cards'
import { monthlySeries } from '../calculations'

const now = new Date(2026, 2, 15, 12, 0, 0)

const card: CreditCard = {
  id: 'card1',
  name: 'Nu',
  limitCents: toCents(1000),
  closingDay: 28,
  dueDay: 5,
  brand: 'mastercard',
  color: '#fff',
  createdAt: '',
}

function tx(p: Partial<Transaction> & Pick<Transaction, 'amountCents' | 'date'>): Transaction {
  return {
    id: Math.random().toString(36).slice(2),
    type: 'expense',
    categoryId: 'c',
    walletId: 'w',
    method: 'card',
    description: '',
    tags: [],
    createdAt: p.date,
    ...p,
  }
}

describe('cardSummary', () => {
  const txs = [
    tx({ amountCents: toCents(200), date: '2026-03-05', cardId: 'card1' }),
    tx({ amountCents: toCents(100), date: '2026-03-10', cardId: 'card1' }),
    tx({ amountCents: toCents(50), date: '2026-03-10', cardId: 'other' }), // other card
    tx({ amountCents: toCents(999), date: '2026-02-01', cardId: 'card1' }), // last month
  ]
  const installments: Installment[] = [
    { id: 'i1', description: 'x', totalCents: toCents(1200), installments: 12, paidCount: 4, firstDate: '2025-11-15', cardId: 'card1', categoryId: 'c', createdAt: '' },
  ]

  const s = cardSummary(card, txs, installments, now)

  it('current invoice = this-month card spend + one open parcel', () => {
    // 200 + 100 (this month, card1) + 1200/12=100 parcel = 400
    expect(s.faturaAtual).toBe(toCents(400))
  })

  it('utilization counts full remaining installment balance', () => {
    // monthSpend 300 + remaining 8 parcels * 100 = 800 → 1100
    expect(s.utilizado).toBe(toCents(1100))
    expect(s.disponivel).toBe(0) // limit 1000 exceeded → clamped
  })
})

describe('monthlySeries', () => {
  it('returns one point per month, oldest first, with net', () => {
    const txs = [
      tx({ type: 'income', amountCents: toCents(1000), date: '2026-03-01' }),
      tx({ type: 'expense', amountCents: toCents(400), date: '2026-03-02' }),
      tx({ type: 'expense', amountCents: toCents(200), date: '2026-02-02' }),
    ]
    const series = monthlySeries(txs, now, 3)
    expect(series).toHaveLength(3)
    expect(series[series.length - 1].key).toBe('2026-03')
    const march = series[series.length - 1]
    expect(march.income).toBe(toCents(1000))
    expect(march.expense).toBe(toCents(400))
    expect(march.net).toBe(toCents(600))
  })
})
