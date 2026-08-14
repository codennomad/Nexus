import { forwardRef } from 'react'
import { cn } from '@/shared/lib/cn'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, hover = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('glass-panel rounded-2xl', hover && 'card-hover cursor-pointer', className)}
      {...props}
    />
  )
)
Card.displayName = 'Card'
