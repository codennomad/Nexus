import { useEffect, useState } from 'react'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import { WALLET_KIND_LABEL, type WalletAccount, type WalletKind } from '@/core/domain'

const KINDS = (Object.keys(WALLET_KIND_LABEL) as WalletKind[]).map((k) => ({
  value: k,
  label: WALLET_KIND_LABEL[k],
}))
const COLORS = ['#8b7dff', '#34d399', '#2dd4bf', '#fbbf24', '#60a5fa', '#fb7185', '#f472b6']

export function WalletForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: WalletAccount | null
}) {
  const { addWallet, updateWallet } = useFinance()
  const [name, setName] = useState('')
  const [kind, setKind] = useState<WalletKind>('checking')
  const [balance, setBalance] = useState(0)
  const [negative, setNegative] = useState(false)
  const [color, setColor] = useState(COLORS[0])
  const [includeInTotal, setIncludeInTotal] = useState(true)

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setKind(editing.kind)
      setBalance(Math.abs(editing.balanceCents))
      setNegative(editing.balanceCents < 0)
      setColor(editing.color)
      setIncludeInTotal(editing.includeInTotal)
    } else {
      setName('')
      setKind('checking')
      setBalance(0)
      setNegative(false)
      setColor(COLORS[0])
      setIncludeInTotal(true)
    }
  }, [open, editing])

  async function save() {
    if (!name.trim()) return
    const balanceCents = negative ? -balance : balance
    if (editing) {
      await updateWallet({ ...editing, name: name.trim(), kind, balanceCents, color, includeInTotal })
    } else {
      await addWallet({ name: name.trim(), kind, balanceCents, color, includeInTotal })
    }
    onOpenChange(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? 'Editar carteira' : 'Nova carteira'}
      description={editing ? undefined : 'Informe o saldo atual real desta conta.'}
    >
      <div className="space-y-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nubank, Carteira, Itaú…" autoFocus />
        </Field>
        <Field label="Tipo">
          <Select options={KINDS} value={kind} onChange={(e) => setKind(e.target.value as WalletKind)} />
        </Field>
        <Field label={editing ? 'Saldo atual' : 'Saldo inicial'}>
          <MoneyInput value={balance} onChange={setBalance} />
        </Field>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={negative} onChange={(e) => setNegative(e.target.checked)} className="accent-[var(--color-expense)]" />
          Saldo negativo (no vermelho)
        </label>
        <Field label="Cor">
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className="h-8 w-8 rounded-full transition-all"
                style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                aria-label={c}
              />
            ))}
          </div>
        </Field>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={includeInTotal} onChange={(e) => setIncludeInTotal(e.target.checked)} className="accent-[var(--color-accent)]" />
          Somar no saldo total
        </label>
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!name.trim()}>
          {editing ? 'Salvar' : 'Criar carteira'}
        </Button>
      </div>
    </Sheet>
  )
}
