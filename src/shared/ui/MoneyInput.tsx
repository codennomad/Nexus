import { formatAmount } from '@/core/domain'
import { cn } from '@/shared/lib/cn'

interface MoneyInputProps {
  value: number // cents
  onChange: (cents: number) => void
  placeholder?: string
  className?: string
  autoFocus?: boolean
}

/** Cents-based input: typing digits fills from the right ("1234" → R$ 12,34). */
export function MoneyInput({ value, onChange, className, autoFocus }: MoneyInputProps) {
  return (
    <div
      className={cn(
        'flex h-11 items-center rounded-xl border border-[var(--color-border)] bg-s2 px-4 text-sm focus-within:border-accent',
        className
      )}
    >
      <span className="mr-1 text-muted">R$</span>
      <input
        inputMode="numeric"
        autoFocus={autoFocus}
        value={value ? formatAmount(value) : ''}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '')
          onChange(digits ? parseInt(digits, 10) : 0)
        }}
        placeholder="0,00"
        className="num w-full flex-1 bg-transparent text-text placeholder:text-faint focus:outline-none"
      />
    </div>
  )
}
