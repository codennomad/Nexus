import type { Cents } from './money'

export type CardBrand = 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard' | 'other'

export interface CreditCard {
  id: string
  name: string
  limitCents: Cents
  /** Day of month the invoice closes. */
  closingDay: number
  /** Day of month the invoice is due. */
  dueDay: number
  brand: CardBrand
  color: string
  /** Optional wallet the invoice is paid from. */
  walletId?: string
  createdAt: string
}

export const CARD_BRAND_LABEL: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  elo: 'Elo',
  amex: 'Amex',
  hipercard: 'Hipercard',
  other: 'Cartão',
}
