import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface StatCardProps {
  label: string
  value: string
  icon?: LucideIcon
  hint?: string
  /** Percentage change vs previous period. */
  delta?: number
  /** Whether a positive delta is good (income) or bad (expense). */
  deltaGoodWhenUp?: boolean
  accent?: string
  size?: 'sm' | 'lg'
  className?: string
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  delta,
  deltaGoodWhenUp = true,
  accent = 'var(--color-accent)',
  size = 'sm',
  className,
}: StatCardProps) {
  const up = (delta ?? 0) >= 0
  const good = up === deltaGoodWhenUp
  const showDelta = delta !== undefined && Number.isFinite(delta) && Math.abs(delta) >= 0.5

  return (
    <div
      className={cn(
        'glass-panel card-hover relative overflow-hidden rounded-2xl p-4',
        size === 'lg' && 'p-5',
        className
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="section-label">{label}</span>
        {Icon && (
          <span
            className="grid h-8 w-8 place-items-center rounded-lg"
            style={{ backgroundColor: `${accent}1f`, color: accent }}
          >
            <Icon size={15} />
          </span>
        )}
      </div>
      <div className={cn('num font-semibold tracking-tight', size === 'lg' ? 'text-3xl' : 'text-xl')}>
        {value}
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        {showDelta && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-[11px] font-semibold',
              good ? 'text-income' : 'text-expense'
            )}
          >
            {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(Math.round(delta!))}%
          </span>
        )}
        {hint && <span className="truncate text-[11px] text-muted">{hint}</span>}
      </div>
    </div>
  )
}
