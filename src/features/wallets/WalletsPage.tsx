import { useMemo, useState } from 'react'
import { ArrowLeftRight, Plus, Wallet as WalletIcon, Pencil, Trash2 } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { useUI } from '@/app/store/ui'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, EmptyState } from '@/shared/ui'
import { WalletForm } from './WalletForm'
import {
  formatBRL,
  WALLET_KIND_LABEL,
  WALLET_KIND_ICON,
  walletDelta,
  type WalletAccount,
} from '@/core/domain'

export function WalletsPage() {
  const { wallets, transactions, deleteWallet } = useFinance()
  const openQuick = useUI((s) => s.openQuick)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<WalletAccount | null>(null)

  const total = wallets
    .filter((w) => w.includeInTotal)
    .reduce((acc, w) => acc + w.balanceCents, 0)

  const monthKey = new Date().toISOString().slice(0, 7)
  const flowByWallet = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of transactions) {
      if (!t.date.startsWith(monthKey)) continue
      for (const w of [t.walletId, t.toWalletId].filter(Boolean) as string[]) {
        map.set(w, (map.get(w) ?? 0) + Math.abs(walletDelta(t, w)))
      }
    }
    return map
  }, [transactions, monthKey])

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (w: WalletAccount) => {
    setEditing(w)
    setFormOpen(true)
  }

  return (
    <div>
      <TopBar title="Carteiras" />

      {wallets.length === 0 ? (
        <Card>
          <EmptyState
            icon={WalletIcon}
            title="Nenhuma carteira ainda"
            description="Crie sua primeira carteira (conta, dinheiro, banco…) com o saldo atual real para começar."
            action={
              <Button variant="primary" size="md" onClick={openNew}>
                <Plus size={16} /> Criar carteira
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <Card className="mb-5 flex items-center justify-between p-5">
            <div>
              <span className="section-label">Total nas carteiras</span>
              <p className="num mt-1 text-3xl font-semibold gradient-text">{formatBRL(total)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="soft" size="sm" onClick={() => openQuick('transfer')}>
                <ArrowLeftRight size={15} />
                Transferir
              </Button>
              <Button variant="primary" size="sm" onClick={openNew}>
                <Plus size={15} />
                Nova
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {wallets.map((w) => (
              <WalletCard
                key={w.id}
                wallet={w}
                movement={flowByWallet.get(w.id) ?? 0}
                onEdit={() => openEdit(w)}
                onDelete={() =>
                  confirm(`Excluir a carteira "${w.name}"? As transações ligadas a ela permanecem.`) &&
                  deleteWallet(w.id)
                }
              />
            ))}
            <button
              onClick={openNew}
              className="glass-panel card-hover flex min-h-[7rem] items-center justify-center gap-2 rounded-2xl border-dashed text-muted hover:text-text"
            >
              <Plus size={18} />
              <span className="text-sm">Nova carteira</span>
            </button>
          </div>
        </>
      )}

      <WalletForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  )
}

function WalletCard({
  wallet,
  movement,
  onEdit,
  onDelete,
}: {
  wallet: WalletAccount
  movement: number
  onEdit: () => void
  onDelete: () => void
}) {
  const Icon = WALLET_KIND_ICON[wallet.kind]
  return (
    <Card className="group card-hover p-5">
      <div className="mb-4 flex items-center justify-between">
        <span
          className="grid h-11 w-11 place-items-center rounded-xl"
          style={{ backgroundColor: `${wallet.color}22`, color: wallet.color }}
        >
          <Icon size={20} />
        </span>
        <div className="flex items-center gap-1">
          <span className="section-label">{WALLET_KIND_LABEL[wallet.kind]}</span>
          <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
            <button onClick={onEdit} className="rounded-lg p-1.5 text-faint hover:text-text" aria-label="Editar">
              <Pencil size={13} />
            </button>
            <button onClick={onDelete} className="rounded-lg p-1.5 text-faint hover:text-expense" aria-label="Excluir">
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted">{wallet.name}</p>
      <p
        className="num mt-1 text-2xl font-semibold tracking-tight"
        style={{ color: wallet.balanceCents >= 0 ? 'var(--color-text)' : 'var(--color-expense)' }}
      >
        {formatBRL(wallet.balanceCents)}
      </p>
      <p className="mt-2 text-[11px] text-faint">
        {movement > 0 ? `${formatBRL(movement)} movimentados este mês` : 'Sem movimento este mês'}
        {!wallet.includeInTotal ? ' · fora do total' : ''}
      </p>
    </Card>
  )
}
