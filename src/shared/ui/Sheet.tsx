import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
}

/**
 * Responsive dialog: slides up from the bottom on mobile, centers on desktop.
 */
export function Sheet({ open, onOpenChange, title, description, children, className }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-scale-in" />
        <Dialog.Content
          className={cn(
            'glass-panel scroll-area fixed z-50 flex flex-col overflow-y-auto border border-[var(--color-border-hi)] focus:outline-none',
            // mobile: bottom sheet
            'inset-x-0 bottom-0 max-h-[90vh] rounded-t-3xl pb-safe',
            // desktop: centered card
            'lg:inset-auto lg:left-1/2 lg:top-1/2 lg:max-h-[85vh] lg:w-[440px] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-3xl',
            'data-[state=open]:animate-fade-up',
            className
          )}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-gradient-to-b from-[var(--color-s2)] to-transparent px-5 pb-3 pt-5">
            <div className="min-w-0">
              {title && <Dialog.Title className="truncate text-lg font-semibold">{title}</Dialog.Title>}
              {description && (
                <Dialog.Description className="mt-0.5 text-xs text-muted">{description}</Dialog.Description>
              )}
            </div>
            <Dialog.Close className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-white/5 hover:text-text">
              <X size={16} />
            </Dialog.Close>
          </div>
          <div className="px-5 pb-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
