import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import { todayISO } from '@/shared/lib/date'
import { formatBRL, type Installment } from '@/core/domain'

export function InstallmentForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Installment | null
}) {
  const { upsertInstallment, cards, categories } = useFinance()
  const expenseCats = categories.filter((c) => c.kind === 'expense')

  const [description, setDescription] = useState('')
  const [total, setTotal] = useState(0)
  const [count, setCount] = useState(12)
  const [paidCount, setPaidCount] = useState(0)
  const [firstDate, setFirstDate] = useState(todayISO())
  const [cardId, setCardId] = useState('')
  const [categoryId, setCategoryId] = useState('')

  useEffect(() => {
    if (!open) return
    if (editing) {
      setDescription(editing.description)
      setTotal(editing.totalCents)
      setCount(editing.installments)
      setPaidCount(editing.paidCount)
      setFirstDate(editing.firstDate.slice(0, 10))
      setCardId(editing.cardId ?? '')
      setCategoryId(editing.categoryId)
    } else {
      setDescription('')
      setTotal(0)
      setCount(12)
      setPaidCount(0)
      setFirstDate(todayISO())
      setCardId(cards[0]?.id ?? '')
      setCategoryId(expenseCats[0]?.id ?? '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])

  const parcel = count > 0 ? Math.round(total / count) : 0

  async function save() {
    if (!description.trim() || total <= 0 || count <= 0) return
    await upsertInstallment({
      id: editing?.id ?? nanoid(),
      description: description.trim(),
      totalCents: total,
      installments: count,
      paidCount: Math.min(paidCount, count),
      firstDate,
      cardId: cardId || undefined,
      categoryId: categoryId || expenseCats[0]?.id || '',
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? 'Editar parcelamento' : 'Novo parcelamento'}>
      <div className="space-y-4">
        <Field label="Descrição">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Notebook" />
        </Field>
        <Field label="Valor total">
          <MoneyInput value={total} onChange={setTotal} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Parcelas">
            <Input type="number" min={1} max={99} value={count} onChange={(e) => setCount(+e.target.value)} />
          </Field>
          <Field label="Já pagas">
            <Input type="number" min={0} max={count} value={paidCount} onChange={(e) => setPaidCount(+e.target.value)} />
          </Field>
          <Field label="1ª parcela">
            <Input type="date" value={firstDate} onChange={(e) => setFirstDate(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Cartão (opcional)">
            <Select
              value={cardId}
              onChange={(e) => setCardId(e.target.value)}
              options={[{ value: '', label: 'Nenhum' }, ...cards.map((c) => ({ value: c.id, label: c.name }))]}
            />
          </Field>
          <Field label="Categoria">
            <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} options={expenseCats.map((c) => ({ value: c.id, label: c.name }))} />
          </Field>
        </div>
        {parcel > 0 && (
          <p className="rounded-xl bg-s2 px-4 py-3 text-center text-sm text-muted">
            {count}× de <span className="num font-semibold text-text">{formatBRL(parcel)}</span>
          </p>
        )}
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!description.trim() || total <= 0}>
          {editing ? 'Salvar' : 'Adicionar parcelamento'}
        </Button>
      </div>
    </Sheet>
  )
}
