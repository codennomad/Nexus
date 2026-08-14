import type { Cents } from './money'

export interface Goal {
  id: string
  name: string
  targetCents: Cents
  savedCents: Cents
  /** ISO date deadline (optional). */
  deadline?: string
  icon: string
  color: string
  createdAt: string
}

export function goalProgress(goal: Goal): number {
  if (goal.targetCents <= 0) return 0
  return Math.min(100, (goal.savedCents / goal.targetCents) * 100)
}
