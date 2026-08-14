import { formatBRL } from '@/core/domain'
import type { DayFlow } from '@/core/engine'

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

/** Financial calendar: one cell per day, intensity by expense magnitude. */
export function CalendarHeatmap({ flow, ref: refDate }: { flow: DayFlow[]; ref: Date }) {
  const maxExpense = Math.max(1, ...flow.map((d) => d.expense))
  const firstWeekday = new Date(refDate.getFullYear(), refDate.getMonth(), 1).getDay()
  const blanks = Array.from({ length: firstWeekday })

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((w, i) => (
          <div key={i} className="text-center text-[10px] font-medium text-faint">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {blanks.map((_, i) => (
          <div key={`b${i}`} />
        ))}
        {flow.map((d) => {
          const intensity = d.expense / maxExpense
          const hasIncome = d.income > 0
          const day = Number(d.date.slice(8, 10))
          return (
            <div
              key={d.date}
              title={`Dia ${day}: ${formatBRL(d.expense)} gastos${hasIncome ? ` · ${formatBRL(d.income)} receita` : ''}`}
              className="group relative aspect-square rounded-md border border-[var(--color-border)]"
              style={{
                backgroundColor:
                  d.expense > 0
                    ? `rgba(251, 113, 133, ${0.12 + intensity * 0.6})`
                    : hasIncome
                      ? 'rgba(52, 211, 153, 0.2)'
                      : 'transparent',
              }}
            >
              <span className="num absolute right-1 top-0.5 text-[9px] text-muted group-hover:text-text">
                {day}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2 text-[10px] text-faint">
        <span>menos</span>
        {[0.15, 0.35, 0.55, 0.75].map((o) => (
          <span key={o} className="h-3 w-3 rounded" style={{ backgroundColor: `rgba(251, 113, 133, ${o})` }} />
        ))}
        <span>mais gastos</span>
      </div>
    </div>
  )
}
