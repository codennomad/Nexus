import { useMemo } from 'react'
import { useFinance } from '@/app/store/finance'
import { usePeriod } from '@/app/store/period'
import {
  computeDashboard,
  generateInsights,
  dailyFlow,
  categoryTotals,
  isSameMonth,
  type FinanceSnapshot,
} from '@/core/engine'

export function useSnapshot(): FinanceSnapshot {
  const {
    wallets,
    transactions,
    bills,
    subscriptions,
    installments,
    investments,
    categories,
  } = useFinance()

  return useMemo(
    () => ({ wallets, transactions, bills, subscriptions, installments, investments, categories }),
    [wallets, transactions, bills, subscriptions, installments, investments, categories]
  )
}

export function useDashboard() {
  const snap = useSnapshot()
  const selectedMonth = usePeriod((s) => s.selectedMonth)
  return useMemo(() => {
    // Scope every engine calc to the selected month via the injectable `now` ref.
    const scoped: FinanceSnapshot = { ...snap, now: selectedMonth }
    const metrics = computeDashboard(scoped)
    const insights = generateInsights(scoped)
    const flow = dailyFlow(snap.transactions, selectedMonth)
    const catTotals = categoryTotals(
      snap.transactions.filter((t) => isSameMonth(t.date, selectedMonth)),
      snap.categories
    )
    return { metrics, insights, flow, catTotals }
  }, [snap, selectedMonth])
}
