import type { Cents } from './money'

export type InvestmentKind = 'cdb' | 'tesouro' | 'stock' | 'crypto' | 'fund'

export interface Investment {
  id: string
  name: string
  kind: InvestmentKind
  investedCents: Cents
  currentCents: Cents
  createdAt: string
}

export const INVESTMENT_KIND_LABEL: Record<InvestmentKind, string> = {
  cdb: 'CDB',
  tesouro: 'Tesouro',
  stock: 'Ações',
  crypto: 'Cripto',
  fund: 'Fundos',
}

/** Profit in cents (can be negative). */
export function investmentProfit(inv: Investment): Cents {
  return inv.currentCents - inv.investedCents
}

/** Return as a percentage (can be negative). */
export function investmentReturn(inv: Investment): number {
  if (inv.investedCents <= 0) return 0
  return (investmentProfit(inv) / inv.investedCents) * 100
}
