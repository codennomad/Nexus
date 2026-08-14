import type { Cents } from './money'
import { Wallet, Landmark, Banknote, PiggyBank, CreditCard, TrendingUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type WalletKind = 'checking' | 'cash' | 'savings' | 'bank' | 'card' | 'investment'

export interface WalletAccount {
  id: string
  name: string
  kind: WalletKind
  /** Current balance in cents. Kept denormalized for instant reads. */
  balanceCents: Cents
  color: string
  /** Whether this wallet counts toward the global "Saldo Atual". */
  includeInTotal: boolean
  createdAt: string
}

export const WALLET_KIND_LABEL: Record<WalletKind, string> = {
  checking: 'Conta Corrente',
  cash: 'Dinheiro',
  savings: 'Caixinha',
  bank: 'Banco',
  card: 'Cartão',
  investment: 'Investimentos',
}

export const WALLET_KIND_ICON: Record<WalletKind, LucideIcon> = {
  checking: Landmark,
  cash: Banknote,
  savings: PiggyBank,
  bank: Wallet,
  card: CreditCard,
  investment: TrendingUp,
}
