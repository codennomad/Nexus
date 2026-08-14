import { useState } from 'react'
import { Plus, Repeat, Pencil, Trash2, CalendarClock } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, Badge, EmptyState } from '@/shared/ui'
import { SubscriptionForm } from './SubscriptionForm'
import { formatBRL, monthlyCost, yearlyCost, type Subscription } from '@/core/domain'
import { fmtDate } from '@/shared/lib/date'
import { formatDistanceToNowStrict, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function SubscriptionsPage() {
  const { subscriptions, removeSubscription } = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Subscription | null>(null)

  const totalMonthly = subscriptions.reduce((a, s) => a + monthlyCost(s), 0)
  const totalYearly = subscriptions.reduce((a, s) => a + yearlyCost(s), 0)
  const sorted = subscriptions.slice().sort((a, b) => a.nextChargeDate.localeCompare(b.nextChargeDate))

  return (
    <div>
      <TopBar title="Assinaturas" />

      <div className="mb-4 grid grid-cols-2 gap-4">
        <Card className="p-4">
          <span className="section-label">Custo mensal</span>
          <p className="num mt-1 text-2xl font-semibold text-expense">{formatBRL(totalMonthly)}</p>
        </Card>
        <Card className="p-4">
          <span className="section-label">Custo anual</span>
          <p className="num mt-1 text-2xl font-semibold text-text">{formatBRL(totalYearly)}</p>
        </Card>
      </div>

      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Nova assinatura
        </Button>
      </div>

      {sorted.length === 0 ? (
        <Card>
          <EmptyState icon={Repeat} title="Nenhuma assinatura" description="Netflix, Spotify, OpenAI, Steam…" />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sorted.map((sub) => (
            <Card key={sub.id} className="group p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold" style={{ backgroundColor: `${sub.color}22`, color: sub.color }}>
                  {sub.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text">{sub.name}</p>
                  <p className="text-[11px] text-muted">
                    usando há {formatDistanceToNowStrict(parseISO(sub.startedAt), { locale: ptBR })}
                  </p>
                </div>
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button onClick={() => { setEditing(sub); setFormOpen(true) }} className="rounded-lg p-1 text-faint hover:text-text">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => confirm(`Excluir ${sub.name}?`) && removeSubscription(sub.id)} className="rounded-lg p-1 text-faint hover:text-expense">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="num text-lg font-semibold text-text">{formatBRL(monthlyCost(sub))}<span className="text-xs text-muted">/mês</span></p>
                  <p className="text-[11px] text-faint">{formatBRL(yearlyCost(sub))}/ano</p>
                </div>
                <Badge tone="neutral">
                  <CalendarClock size={11} /> {fmtDate(sub.nextChargeDate)}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SubscriptionForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  )
}
