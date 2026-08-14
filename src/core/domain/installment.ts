import type { Cents } from './money'

export interface Installment {
  id: string
  description: string
  totalCents: Cents
  /** Total number of installments. */
  installments: number
  /** How many have already been paid. */
  paidCount: number
  /** ISO date of the first installment. */
  firstDate: string
  cardId?: string
  categoryId: string
  createdAt: string
}

export function installmentValue(inst: Installment): Cents {
  if (inst.installments <= 0) return 0
  return Math.round(inst.totalCents / inst.installments)
}

export function remainingCount(inst: Installment): number {
  return Math.max(0, inst.installments - inst.paidCount)
}

export function remainingCents(inst: Installment): Cents {
  return installmentValue(inst) * remainingCount(inst)
}
