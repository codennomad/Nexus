import { useState } from 'react'
import { Plus, Layers, Pencil, Trash2, Check } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, EmptyState, PayWalletSheet } from '@/shared/ui'
import { InstallmentForm } from './InstallmentForm'
import {
  formatBRL,
  installmentValue,
  remainingCount,
  remainingCents,
  type Installment,
} from '@/core/domain'

export function InstallmentsPage() {
  const { installments, removeInstallment, payInstallment } = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Installment | null>(null)
  const [paying, setPaying] = useState<Installment | null>(null)

  const monthlyImpact = installments
    .filter((i) => remainingCount(i) > 0)
    .reduce((a, i) => a + installmentValue(i), 0)
  const totalRemaining = installments.reduce((a, i) => a + remainingCents(i), 0)

  return (
    <div>
      <TopBar title="Parcelamentos" />

      <div className="mb-4 grid grid-cols-2 gap-4">
        <Card className="p-4">
          <span className="section-label">Impacto mensal</span>
          <p className="num mt-1 text-2xl font-semibold text-expense">{formatBRL(monthlyImpact)}</p>
          <p className="mt-0.5 text-[11px] text-faint">soma das parcelas ativas</p>
        </Card>
        <Card className="p-4">
          <span className="section-label">Falta pagar</span>
          <p className="num mt-1 text-2xl font-semibold text-text">{formatBRL(totalRemaining)}</p>
          <p className="mt-0.5 text-[11px] text-faint">saldo devedor total</p>
        </Card>
      </div>

      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Novo parcelamento
        </Button>
      </div>

      {installments.length === 0 ? (
        <Card>
          <EmptyState icon={Layers} title="Nenhum parcelamento" description="Cadastre compras parceladas e acompanhe o impacto." />
        </Card>
      ) : (
        <div className="space-y-3">
          {installments.map((inst) => {
            const remaining = remainingCount(inst)
            const done = inst.installments - remaining
            const pct = (done / inst.installments) * 100
            return (
              <Card key={inst.id} className="group p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-text">{inst.description}</p>
                    <p className="text-[11px] text-muted">
                      {formatBRL(inst.totalCents)} · {inst.installments}× de {formatBRL(installmentValue(inst))}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {remaining > 0 && (
                      <Button variant="income" size="sm" onClick={() => setPaying(inst)}>
                        <Check size={14} /> Pagar parcela
                      </Button>
                    )}
                    <button onClick={() => { setEditing(inst); setFormOpen(true) }} className="rounded-lg p-1.5 text-faint opacity-0 hover:bg-white/5 hover:text-text group-hover:opacity-100">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => confirm(`Excluir ${inst.description}?`) && removeInstallment(inst.id)} className="rounded-lg p-1.5 text-faint opacity-0 hover:bg-expense/10 hover:text-expense group-hover:opacity-100">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="num shrink-0 text-xs text-muted">
                    {remaining > 0 ? `${done}/${inst.installments} · faltam ${formatBRL(remainingCents(inst))}` : 'Quitado ✓'}
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <InstallmentForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
      {paying && (
        <PayWalletSheet
          open={!!paying}
          onOpenChange={(o) => !o && setPaying(null)}
          title={`Pagar parcela — ${paying.description}`}
          amountCents={installmentValue(paying)}
          onConfirm={(walletId) => payInstallment(paying.id, walletId)}
        />
      )}
    </div>
  )
}
