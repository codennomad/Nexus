import type { Cents } from './money'

export type SubscriptionCycle = 'monthly' | 'yearly'

export interface Subscription {
  id: string
  name: string
  amountCents: Cents
  cycle: SubscriptionCycle
  /** ISO date of the next charge. */
  nextChargeDate: string
  /** ISO date the subscription started (for "tempo usando"). */
  startedAt: string
  categoryId: string
  color: string
  createdAt: string
}

/** Normalized monthly cost of a subscription, in cents. */
export function monthlyCost(sub: Subscription): Cents {
  return sub.cycle === 'yearly' ? Math.round(sub.amountCents / 12) : sub.amountCents
}

/** Normalized yearly cost of a subscription, in cents. */
export function yearlyCost(sub: Subscription): Cents {
  return sub.cycle === 'monthly' ? sub.amountCents * 12 : sub.amountCents
}
