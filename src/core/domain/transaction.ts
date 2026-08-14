import type { Cents } from './money'

export type TransactionType = 'income' | 'expense' | 'transfer'

/** How the money moved — surfaced as event flavor in the timeline. */
export type TransactionMethod = 'pix' | 'card' | 'cash' | 'transfer' | 'boleto' | 'other'

/**
 * Settlement state. `paid` (default) hits the wallet balance immediately.
 * `pending` = logged now but not yet paid — does NOT touch the balance until
 * settled, but still shows in its month and counts toward "committed".
 */
export type TransactionStatus = 'paid' | 'pending'

export interface Transaction {
  id: string
  type: TransactionType
  /** Always a positive magnitude in cents; `type` gives the direction. */
  amountCents: Cents
  /** ISO date (YYYY-MM-DD or full ISO). */
  date: string
  categoryId: string
  walletId: string
  /** Destination wallet — only for transfers. */
  toWalletId?: string
  cardId?: string
  method: TransactionMethod
  description: string
  tags: string[]
  installmentId?: string
  subscriptionId?: string
  billId?: string
  /** Undefined is treated as 'paid' (backward-compatible with older records). */
  status?: TransactionStatus
  createdAt: string
}

/** True when a transaction is logged but not yet paid (no balance effect yet). */
export function isPending(tx: Pick<Transaction, 'status'>): boolean {
  return tx.status === 'pending'
}

export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>

/** Signed effect of a transaction on a given wallet's balance, in cents. */
export function walletDelta(tx: Transaction, walletId: string): Cents {
  if (tx.type === 'income' && tx.walletId === walletId) return tx.amountCents
  if (tx.type === 'expense' && tx.walletId === walletId) return -tx.amountCents
  if (tx.type === 'transfer') {
    if (tx.walletId === walletId) return -tx.amountCents
    if (tx.toWalletId === walletId) return tx.amountCents
  }
  return 0
}

export const METHOD_LABEL: Record<TransactionMethod, string> = {
  pix: 'PIX',
  card: 'Cartão',
  cash: 'Dinheiro',
  transfer: 'Transferência',
  boleto: 'Boleto',
  other: 'Outro',
}
