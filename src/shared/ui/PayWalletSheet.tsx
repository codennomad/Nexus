import { useEffect, useState } from 'react'
import { useFinance } from '@/app/store/finance'
import { WALLET_KIND_ICON, formatBRL } from '@/core/domain'
import { Sheet } from './Sheet'
import { Button } from './Button'
import { cn } from '@/shared/lib/cn'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  amountCents: number
  onConfirm: (walletId: string) => void | Promise<void>
}

/** Pick which wallet an outgoing payment comes from. */
export function PayWalletSheet({ open, onOpenChange, title, amountCents, onConfirm }: Props) {
  const wallets = useFinance((s) => s.wallets)
  const [walletId, setWalletId] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) setWalletId(wallets[0]?.id ?? '')
  }, [open, wallets])

  async function confirm() {
    if (!walletId || busy) return
    setBusy(true)
    await onConfirm(walletId)
    setBusy(false)
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={title} description={`Pagar ${formatBRL(amountCents)}`}>
      <div className="space-y-2">
        {wallets.map((w) => {
          const Icon = WALLET_KIND_ICON[w.kind]
          const active = walletId === w.id
          return (
            <button
              key={w.id}
              onClick={() => setWalletId(w.id)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all',
                active ? 'border-accent bg-[var(--color-accent-dim)]' : 'border-[var(--color-border)] hover:bg-white/5'
              )}
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ backgroundColor: `${w.color}22`, color: w.color }}>
                <Icon size={16} />
              </span>
              <span className="flex-1 text-sm text-text">{w.name}</span>
              <span className="num text-xs text-muted">{formatBRL(w.balanceCents)}</span>
            </button>
          )
        })}
        <Button variant="primary" size="lg" className="mt-3 w-full" onClick={confirm} disabled={!walletId || busy}>
          Confirmar pagamento
        </Button>
      </div>
    </Sheet>
  )
}
