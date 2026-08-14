import { useMemo, useState } from 'react'
import { Plus, ReceiptText, Pencil, Trash2, Check, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, Badge, EmptyState, PayWalletSheet } from '@/shared/ui'
import { BillForm } from './BillForm'
import { formatBRL, categoryIcon, type Bill, type BillStatus } from '@/core/domain'

function effectiveStatus(bill: Bill, now: Date): BillStatus {
  if (bill.status === 'paid') return 'paid'
  return bill.dueDay < now.getDate() ? 'overdue' : 'pending'
}

const STATUS_META: Record<BillStatus, { label: string; tone: 'income' | 'warn' | 'expense'; icon: typeof Check }> = {
  paid: { label: 'Pago', tone: 'income', icon: CheckCircle2 },
  pending: { label: 'Pendente', tone: 'warn', icon: Clock },
  overdue: { label: 'Atrasado', tone: 'expense', icon: AlertCircle },
}

export function BillsPage() {
  const { bills, categories, removeBill, payBill } = useFinance()
  const now = new Date()
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Bill | null>(null)
  const [paying, setPaying] = useState<Bill | null>(null)

  const sorted = useMemo(
    () => bills.slice().sort((a, b) => a.dueDay - b.dueDay),
    [bills]
  )
  const totalPending = sorted
    .filter((b) => effectiveStatus(b, now) !== 'paid')
    .reduce((acc, b) => acc + b.amountCents, 0)
  const totalPaid = sorted.filter((b) => b.status === 'paid').reduce((acc, b) => acc + b.amountCents, 0)

  return (
    <div>
      <TopBar title="Contas" />

      <div className="mb-4 grid grid-cols-2 gap-4">
        <Card className="p-4">
          <span className="section-label">A pagar</span>
          <p className="num mt-1 text-2xl font-semibold text-warn">{formatBRL(totalPending)}</p>
        </Card>
        <Card className="p-4">
          <span className="section-label">Pago este mês</span>
          <p className="num mt-1 text-2xl font-semibold text-income">{formatBRL(totalPaid)}</p>
        </Card>
      </div>

      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Nova conta
        </Button>
      </div>

      {sorted.length === 0 ? (
        <Card>
          <EmptyState icon={ReceiptText} title="Nenhuma conta cadastrada" description="Água, energia, internet, aluguel…" />
        </Card>
      ) : (
        <Card className="divide-y divide-[var(--color-border)] p-2">
          {sorted.map((bill) => {
            const status = effectiveStatus(bill, now)
            const meta = STATUS_META[status]
            const cat = catMap.get(bill.categoryId)
            const Icon = categoryIcon(cat?.icon ?? 'bill')
            const StatusIcon = meta.icon
            return (
              <div key={bill.id} className="group flex items-center gap-3 px-2 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${cat?.color ?? '#fbbf24'}22`, color: cat?.color ?? '#fbbf24' }}>
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-text">{bill.name}</p>
                  <p className="text-[11px] text-muted">Vence dia {bill.dueDay}{bill.recurring ? ' · todo mês' : ''}</p>
                </div>
                <Badge tone={meta.tone} className="hidden sm:inline-flex">
                  <StatusIcon size={11} /> {meta.label}
                </Badge>
                <span className="num w-24 shrink-0 text-right text-sm font-semibold text-text">{formatBRL(bill.amountCents)}</span>
                <div className="flex shrink-0 items-center gap-1">
                  {status !== 'paid' && (
                    <Button variant="income" size="sm" onClick={() => setPaying(bill)}>
                      <Check size={14} /> Pagar
                    </Button>
                  )}
                  <button onClick={() => { setEditing(bill); setFormOpen(true) }} className="rounded-lg p-1.5 text-faint opacity-0 hover:bg-white/5 hover:text-text group-hover:opacity-100">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => confirm(`Excluir ${bill.name}?`) && removeBill(bill.id)} className="rounded-lg p-1.5 text-faint opacity-0 hover:bg-expense/10 hover:text-expense group-hover:opacity-100">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </Card>
      )}

      <BillForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
      {paying && (
        <PayWalletSheet
          open={!!paying}
          onOpenChange={(o) => !o && setPaying(null)}
          title={`Pagar ${paying.name}`}
          amountCents={paying.amountCents}
          onConfirm={(walletId) => payBill(paying.id, walletId)}
        />
      )}
    </div>
  )
}
