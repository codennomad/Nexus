import { forwardRef } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40 select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-void rounded-xl font-semibold hover:brightness-110 active:scale-[0.97] glow-accent',
        outline:
          'border border-[var(--color-border-hi)] text-text bg-transparent rounded-xl hover:border-accent hover:text-accent active:scale-[0.97]',
        ghost:
          'text-muted bg-transparent rounded-lg hover:text-text hover:bg-white/5 active:scale-[0.97]',
        soft: 'bg-white/5 text-text rounded-xl hover:bg-white/10 active:scale-[0.97]',
        danger:
          'border border-danger/30 text-danger bg-transparent rounded-xl hover:bg-danger/10 active:scale-[0.97]',
        income: 'bg-income-dim text-income rounded-xl hover:brightness-110 active:scale-[0.97]',
        expense: 'bg-expense-dim text-expense rounded-xl hover:brightness-110 active:scale-[0.97]',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-11 px-5 text-sm',
        lg: 'h-13 px-6 text-base',
        xl: 'h-14 px-7 text-base',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
      },
    },
    defaultVariants: { variant: 'outline', size: 'md' },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  }
)
Button.displayName = 'Button'

export { buttonVariants }
