import {
  Gauge,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  AlertTriangle,
  Crown,
  ArrowUpRight,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import type { Insight, InsightTone } from '@/core/engine'
import { cn } from '@/shared/lib/cn'

const ICONS: Record<string, LucideIcon> = {
  gauge: Gauge,
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
  'piggy-bank': PiggyBank,
  'alert-triangle': AlertTriangle,
  crown: Crown,
  'arrow-up-right': ArrowUpRight,
}

const TONE: Record<InsightTone, string> = {
  positive: 'text-income',
  negative: 'text-expense',
  warning: 'text-warn',
  neutral: 'text-accent',
}

export function InsightStrip({ insights }: { insights: Insight[] }) {
  if (!insights.length) return null
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Sparkles size={13} className="text-accent" />
        <span className="section-label">Insights</span>
      </div>
      <div className="scroll-area flex gap-3 overflow-x-auto pb-1">
        {insights.map((ins) => {
          const Icon = ICONS[ins.icon] ?? Sparkles
          return (
            <div
              key={ins.id}
              className="glass-panel flex w-64 shrink-0 items-start gap-3 rounded-2xl p-4"
            >
              <span className={cn('mt-0.5 shrink-0', TONE[ins.tone])}>
                <Icon size={18} />
              </span>
              <p className="text-[13px] leading-snug text-text">{ins.message}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
