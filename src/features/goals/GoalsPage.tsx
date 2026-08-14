import { useState } from 'react'
import { Plus, Target, Pencil, Trash2, PlusCircle, MinusCircle } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, EmptyState, MetricRing } from '@/shared/ui'
import { GoalForm } from './GoalForm'
import { formatBRL, goalProgress, categoryIcon, type Goal } from '@/core/domain'
import { fmtDate } from '@/shared/lib/date'

export function GoalsPage() {
  const { goals, contributeGoal, removeGoal } = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)

  const totalTarget = goals.reduce((a, g) => a + g.targetCents, 0)
  const totalSaved = goals.reduce((a, g) => a + g.savedCents, 0)

  function contribute(goal: Goal, sign: 1 | -1) {
    const raw = window.prompt(`${sign > 0 ? 'Adicionar a' : 'Retirar de'} "${goal.name}" (R$):`)
    if (!raw) return
    const cents = Math.round(parseFloat(raw.replace('.', '').replace(',', '.')) * 100)
    if (Number.isFinite(cents) && cents > 0) contributeGoal(goal.id, sign * cents)
  }

  return (
    <div>
      <TopBar title="Metas" />

      <Card className="mb-4 flex items-center justify-between p-5">
        <div>
          <span className="section-label">Guardado no total</span>
          <p className="num mt-1 text-3xl font-semibold gradient-text">{formatBRL(totalSaved)}</p>
          <p className="mt-1 text-xs text-muted">de {formatBRL(totalTarget)} em metas</p>
        </div>
        <MetricRing value={totalTarget ? (totalSaved / totalTarget) * 100 : 0} size={72} strokeWidth={5} />
      </Card>

      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Nova meta
        </Button>
      </div>

      {goals.length === 0 ? (
        <Card>
          <EmptyState icon={Target} title="Nenhuma meta ainda" description="Crie objetivos como reserva, viagem ou um novo notebook." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {goals.map((goal) => {
            const pct = goalProgress(goal)
            const Icon = categoryIcon(goal.icon)
            const remaining = Math.max(0, goal.targetCents - goal.savedCents)
            return (
              <Card key={goal.id} className="group p-5">
                <div className="flex items-start gap-4">
                  <MetricRing value={pct} size={64} strokeWidth={5} color={goal.color} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Icon size={16} style={{ color: goal.color }} />
                        <p className="truncate font-medium text-text">{goal.name}</p>
                      </div>
                      <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <button onClick={() => { setEditing(goal); setFormOpen(true) }} className="rounded-lg p-1 text-faint hover:text-text">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => confirm(`Excluir "${goal.name}"?`) && removeGoal(goal.id)} className="rounded-lg p-1 text-faint hover:text-expense">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="num mt-1 text-lg font-semibold text-text">{formatBRL(goal.savedCents)}</p>
                    <p className="text-[11px] text-muted">
                      faltam {formatBRL(remaining)}
                      {goal.deadline ? ` · até ${fmtDate(goal.deadline)}` : ''}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="soft" size="sm" className="flex-1" onClick={() => contribute(goal, 1)}>
                    <PlusCircle size={14} /> Guardar
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => contribute(goal, -1)}>
                    <MinusCircle size={14} /> Retirar
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <GoalForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  )
}
