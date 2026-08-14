import { create } from 'zustand'
import { addMonths } from '@/core/engine'

/** Normalize any date to the 1st of its month (the canonical selected-month value). */
function firstOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

interface PeriodState {
  /** The month the whole app is currently scoped to (always the 1st of the month). */
  selectedMonth: Date
  setMonth: (d: Date) => void
  prevMonth: () => void
  nextMonth: () => void
  goToday: () => void
}

export const usePeriod = create<PeriodState>((set) => ({
  selectedMonth: firstOfMonth(new Date()),
  setMonth: (d) => set({ selectedMonth: firstOfMonth(d) }),
  prevMonth: () => set((s) => ({ selectedMonth: addMonths(s.selectedMonth, -1) })),
  nextMonth: () => set((s) => ({ selectedMonth: addMonths(s.selectedMonth, 1) })),
  goToday: () => set({ selectedMonth: firstOfMonth(new Date()) }),
}))
