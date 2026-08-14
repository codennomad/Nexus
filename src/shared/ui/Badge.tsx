import { cn } from '@/shared/lib/cn'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: string
  tone?: 'accent' | 'income' | 'expense' | 'warn' | 'neutral'
}

const TONE: Record<NonNullable<BadgeProps['tone']>, string> = {
  accent: 'text-accent bg-[var(--color-accent-dim)]',
  income: 'text-income bg-[var(--color-income-dim)]',
  expense: 'text-expense bg-[var(--color-expense-dim)]',
  warn: 'text-warn bg-[rgba(251,191,36,0.14)]',
  neutral: 'text-muted bg-white/5',
}

export function Badge({ className, color, tone = 'neutral', style, children, ...props }: BadgeProps) {
  const custom = color
    ? { color, backgroundColor: `${color}22`, ...style }
    : style
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium',
        !color && TONE[tone],
        className
      )}
      style={custom}
      {...props}
    >
      {children}
    </span>
  )
}
