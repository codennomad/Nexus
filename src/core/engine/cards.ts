import {
  sumCents,
  installmentValue,
  remainingCount,
  remainingCents,
  type Cents,
  type CreditCard,
  type Transaction,
  type Installment,
} from '@/core/domain'
import { isSameMonth } from './calculations'

export interface CardSummary {
  faturaAtual: Cents
  proximaFatura: Cents
  utilizado: Cents
  disponivel: Cents
  utilizacaoPct: number
}

/**
 * Summarizes a card. The current invoice is the card's expenses this month plus
 * one parcel of each open installment tied to it; utilization also counts the
 * full remaining installment balance against the limit.
 */
export function cardSummary(
  card: CreditCard,
  transactions: Transaction[],
  installments: Installment[],
  ref: Date = new Date()
): CardSummary {
  const cardInstallments = installments.filter((i) => i.cardId === card.id && remainingCount(i) > 0)

  const monthSpend = sumCents(
    transactions
      .filter((t) => t.type === 'expense' && t.cardId === card.id && !t.installmentId && isSameMonth(t.date, ref))
      .map((t) => t.amountCents)
  )
  const parcelsThisMonth = sumCents(cardInstallments.map((i) => installmentValue(i)))
  const faturaAtual = monthSpend + parcelsThisMonth

  // Next invoice: one more parcel of each installment with 2+ remaining.
  const proximaFatura = sumCents(
    cardInstallments.filter((i) => remainingCount(i) >= 2).map((i) => installmentValue(i))
  )

  const openInstallmentBalance = sumCents(cardInstallments.map((i) => remainingCents(i)))
  const utilizado = monthSpend + openInstallmentBalance
  const disponivel = Math.max(0, card.limitCents - utilizado)
  const utilizacaoPct = card.limitCents > 0 ? (utilizado / card.limitCents) * 100 : 0

  return { faturaAtual, proximaFatura, utilizado, disponivel, utilizacaoPct }
}

/** Human label for the current billing cycle, e.g. "fecha dia 28". */
export function closingLabel(card: CreditCard): string {
  return `fecha dia ${card.closingDay} · vence dia ${card.dueDay}`
}
