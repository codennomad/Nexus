import type { Cents } from './money'

export type BillStatus = 'pending' | 'paid' | 'overdue'

export interface Bill {
  id: string
  name: string
  amountCents: Cents
  /** Day of month it is due. */
  dueDay: number
  categoryId: string
  status: BillStatus
  recurring: boolean
  /** ISO date it was last paid, when applicable. */
  paidAt?: string
  createdAt: string
}

export const BILL_STATUS_LABEL: Record<BillStatus, string> = {
  pending: 'Pendente',
  paid: 'Pago',
  overdue: 'Atrasado',
}
