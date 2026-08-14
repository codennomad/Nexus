import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import { CARD_BRAND_LABEL, type CreditCard, type CardBrand } from '@/core/domain'

const BRANDS = Object.entries(CARD_BRAND_LABEL).map(([value, label]) => ({ value, label }))
const COLORS = ['#8b7dff', '#34d399', '#fb7185', '#fbbf24', '#60a5fa', '#f472b6']

export function CardForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: CreditCard | null
}) {
  const { upsertCard, wallets } = useFinance()
  const [name, setName] = useState('')
  const [limit, setLimit] = useState(0)
  const [brand, setBrand] = useState<CardBrand>('mastercard')
  const [closingDay, setClosingDay] = useState(28)
  const [dueDay, setDueDay] = useState(5)
  const [color, setColor] = useState(COLORS[0])
  const [walletId, setWalletId] = useState('')

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setLimit(editing.limitCents)
      setBrand(editing.brand)
      setClosingDay(editing.closingDay)
      setDueDay(editing.dueDay)
      setColor(editing.color)
      setWalletId(editing.walletId ?? '')
    } else {
      setName('')
      setLimit(0)
      setBrand('mastercard')
      setClosingDay(28)
      setDueDay(5)
      setColor(COLORS[0])
      setWalletId(wallets[0]?.id ?? '')
    }
  }, [open, editing, wallets])

  async function save() {
    if (!name.trim() || limit <= 0) return
    await upsertCard({
      id: editing?.id ?? nanoid(),
      name: name.trim(),
      limitCents: limit,
      brand,
      closingDay,
      dueDay,
      color,
      walletId: walletId || undefined,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? 'Editar cartão' : 'Novo cartão'}>
      <div className="space-y-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nubank" />
        </Field>
        <Field label="Limite">
          <MoneyInput value={limit} onChange={setLimit} />
        </Field>
        <Field label="Bandeira">
          <Select options={BRANDS} value={brand} onChange={(e) => setBrand(e.target.value as CardBrand)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha dia">
            <Input type="number" min={1} max={31} value={closingDay} onChange={(e) => setClosingDay(+e.target.value)} />
          </Field>
          <Field label="Vence dia">
            <Input type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(+e.target.value)} />
          </Field>
        </div>
        <Field label="Cor">
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className="h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-[var(--color-s2)] transition-all"
                style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : 'none', outline: color === c ? `2px solid ${c}` : 'none' }}
                aria-label={c}
              />
            ))}
          </div>
        </Field>
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!name.trim() || limit <= 0}>
          {editing ? 'Salvar' : 'Adicionar cartão'}
        </Button>
      </div>
    </Sheet>
  )
}
