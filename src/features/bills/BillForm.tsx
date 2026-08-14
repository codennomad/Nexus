import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import type { Bill } from '@/core/domain'

export function BillForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Bill | null
}) {
  const { upsertBill, categories } = useFinance()
  const expenseCats = categories.filter((c) => c.kind === 'expense')

  const [name, setName] = useState('')
  const [amount, setAmount] = useState(0)
  const [dueDay, setDueDay] = useState(10)
  const [categoryId, setCategoryId] = useState('')
  const [recurring, setRecurring] = useState(true)

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setAmount(editing.amountCents)
      setDueDay(editing.dueDay)
      setCategoryId(editing.categoryId)
      setRecurring(editing.recurring)
    } else {
      setName('')
      setAmount(0)
      setDueDay(10)
      setCategoryId(expenseCats[0]?.id ?? '')
      setRecurring(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])

  async function save() {
    if (!name.trim() || amount <= 0) return
    await upsertBill({
      id: editing?.id ?? nanoid(),
      name: name.trim(),
      amountCents: amount,
      dueDay,
      categoryId: categoryId || expenseCats[0]?.id || '',
      status: editing?.status ?? 'pending',
      recurring,
      paidAt: editing?.paidAt,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? 'Editar conta' : 'Nova conta'}>
      <div className="space-y-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Energia" />
        </Field>
        <Field label="Valor">
          <MoneyInput value={amount} onChange={setAmount} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Vence dia">
            <Input type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(+e.target.value)} />
          </Field>
          <Field label="Categoria">
            <Select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              options={expenseCats.map((c) => ({ value: c.id, label: c.name }))}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={recurring} onChange={(e) => setRecurring(e.target.checked)} className="accent-[var(--color-accent)]" />
          Conta recorrente (todo mês)
        </label>
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!name.trim() || amount <= 0}>
          {editing ? 'Salvar' : 'Adicionar conta'}
        </Button>
      </div>
    </Sheet>
  )
}
