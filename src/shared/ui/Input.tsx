import { forwardRef } from 'react'
import { cn } from '@/shared/lib/cn'

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-11 w-full rounded-xl border border-[var(--color-border)] bg-s2 px-4 text-sm text-text',
        'placeholder:text-faint focus:border-accent focus:outline-none',
        'transition-colors',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'

export const Field = ({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) => (
  <label className={cn('block space-y-1.5', className)}>
    <span className="section-label">{label}</span>
    {children}
  </label>
)
