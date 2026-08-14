import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePeriod } from '@/app/store/period'
import { monthKey } from '@/core/engine'
import { fmtMonthLabel } from '@/shared/lib/date'

/** Global month navigator — scopes Dashboard, Transações and Timeline to one month. */
export function MonthNav() {
  const { selectedMonth, prevMonth, nextMonth, goToday } = usePeriod()
  const isCurrent = monthKey(selectedMonth) === monthKey(new Date())

  return (
    <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-s2 p-1.5">
      <button
        onClick={prevMonth}
        aria-label="Mês anterior"
        className="grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-white/5 hover:text-text active:scale-95"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="flex items-center gap-2">
        <span
          key={monthKey(selectedMonth)}
          className="animate-fade-up select-none text-sm font-semibold capitalize text-text"
        >
          {fmtMonthLabel(selectedMonth)}
        </span>
        {!isCurrent && (
          <button
            onClick={goToday}
            className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-muted transition-colors hover:text-text"
          >
            hoje
          </button>
        )}
      </div>

      <button
        onClick={nextMonth}
        aria-label="Próximo mês"
        className="grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-white/5 hover:text-text active:scale-95"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
