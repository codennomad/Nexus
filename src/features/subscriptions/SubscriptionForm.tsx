import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import { todayISO } from '@/shared/lib/date'
import type { Subscription, SubscriptionCycle } from '@/core/domain'

const CYCLES = [
  { value: 'monthly', label: 'Mensal' },
  { value: 'yearly', label: 'Anual' },
]
const COLORS = ['#e50914', '#1db954', '#10a37f', '#8b7dff', '#fbbf24', '#60a5fa']

export function SubscriptionForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Subscription | null
}) {
  const { upsertSubscription, categories } = useFinance()
  const expenseCats = categories.filter((c) => c.kind === 'expense')

  const [name, setName] = useState('')
  const [amount, setAmount] = useState(0)
  const [cycle, setCycle] = useState<SubscriptionCycle>('monthly')
  const [nextChargeDate, setNextChargeDate] = useState(todayISO())
  const [startedAt, setStartedAt] = useState(todayISO())
  const [categoryId, setCategoryId] = useState('')
  const [color, setColor] = useState(COLORS[0])

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setAmount(editing.amountCents)
      setCycle(editing.cycle)
      setNextChargeDate(editing.nextChargeDate.slice(0, 10))
      setStartedAt(editing.startedAt.slice(0, 10))
      setCategoryId(editing.categoryId)
      setColor(editing.color)
    } else {
      setName('')
      setAmount(0)
      setCycle('monthly')
      setNextChargeDate(todayISO())
      setStartedAt(todayISO())
      setCategoryId(expenseCats.find((c) => c.id === 'cat-subscription')?.id ?? expenseCats[0]?.id ?? '')
      setColor(COLORS[0])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])

  async function save() {
    if (!name.trim() || amount <= 0) return
    await upsertSubscription({
      id: editing?.id ?? nanoid(),
      name: name.trim(),
      amountCents: amount,
      cycle,
      nextChargeDate,
      startedAt,
      categoryId: categoryId || expenseCats[0]?.id || '',
      color,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? 'Editar assinatura' : 'Nova assinatura'}>
      <div className="space-y-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Netflix" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Valor">
            <MoneyInput value={amount} onChange={setAmount} />
          </Field>
          <Field label="Ciclo">
            <Select options={CYCLES} value={cycle} onChange={(e) => setCycle(e.target.value as SubscriptionCycle)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Próxima cobrança">
            <Input type="date" value={nextChargeDate} onChange={(e) => setNextChargeDate(e.target.value)} />
          </Field>
          <Field label="Usando desde">
            <Input type="date" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} />
          </Field>
        </div>
        <Field label="Cor">
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} className="h-8 w-8 rounded-full transition-all" style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }} aria-label={c} />
            ))}
          </div>
        </Field>
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!name.trim() || amount <= 0}>
          {editing ? 'Salvar' : 'Adicionar assinatura'}
        </Button>
      </div>
    </Sheet>
  )
}
