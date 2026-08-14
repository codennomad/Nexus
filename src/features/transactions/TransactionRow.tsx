import { Trash2, Check } from 'lucide-react'
import {
  categoryIcon,
  formatSigned,
  formatBRL,
  METHOD_LABEL,
  isPending,
  type Transaction,
  type Category,
  type WalletAccount,
} from '@/core/domain'
import { cn } from '@/shared/lib/cn'

interface Props {
  tx: Transaction
  category?: Category
  wallet?: WalletAccount
  toWallet?: WalletAccount
  onDelete?: (id: string) => void
  onSettle?: (id: string) => void
}

export function TransactionRow({ tx, category, wallet, toWallet, onDelete, onSettle }: Props) {
  const Icon = categoryIcon(category?.icon ?? (tx.type === 'transfer' ? 'transfer' : 'other'))
  const color = category?.color ?? '#94a3b8'
  const pending = isPending(tx)
  const signed =
    tx.type === 'expense' ? -tx.amountCents : tx.type === 'income' ? tx.amountCents : tx.amountCents

  const subtitle =
    tx.type === 'transfer'
      ? `${wallet?.name ?? '—'} → ${toWallet?.name ?? '—'}`
      : `${category?.name ?? 'Outros'} · ${wallet?.name ?? ''} · ${METHOD_LABEL[tx.method]}`

  return (
    <div className="group flex items-center gap-3 px-2 py-2.5">
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
        style={{
          backgroundColor: tx.type === 'transfer' ? 'rgba(255,255,255,0.05)' : `${color}22`,
          color: tx.type === 'transfer' ? 'var(--color-muted)' : color,
        }}
      >
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm text-text">
          <span className="truncate">{tx.description || category?.name || 'Transferência'}</span>
          {pending && (
            <span className="shrink-0 rounded-md border border-warn/30 bg-warn/10 px-1.5 py-0.5 text-[10px] font-medium text-warn">
              A pagar
            </span>
          )}
        </p>
        <p className="truncate text-[11px] text-muted">{subtitle}</p>
      </div>
      {pending && onSettle && (
        <button
          onClick={() => onSettle(tx.id)}
          className="shrink-0 rounded-lg border border-income/30 bg-income/10 px-2 py-1 text-[11px] font-medium text-income transition-colors hover:bg-income/20"
          aria-label="Marcar como pago"
        >
          <span className="flex items-center gap-1">
            <Check size={13} /> Pagar
          </span>
        </button>
      )}
      <span
        className={cn(
          'num shrink-0 text-sm font-semibold',
          pending && 'opacity-50',
          tx.type === 'income' ? 'text-income' : tx.type === 'expense' ? 'text-expense' : 'text-muted'
        )}
      >
        {tx.type === 'transfer' ? `↔ ${formatBRL(tx.amountCents)}` : formatSigned(signed)}
      </span>
      {onDelete && (
        <button
          onClick={() => onDelete(tx.id)}
          className="shrink-0 rounded-lg p-1.5 text-faint opacity-0 transition-all hover:bg-expense/10 hover:text-expense group-hover:opacity-100"
          aria-label="Excluir"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  )
}
