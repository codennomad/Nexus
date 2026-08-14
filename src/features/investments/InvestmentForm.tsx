import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import { INVESTMENT_KIND_LABEL, type Investment, type InvestmentKind } from '@/core/domain'

const KINDS = Object.entries(INVESTMENT_KIND_LABEL).map(([value, label]) => ({ value, label }))

export function InvestmentForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Investment | null
}) {
  const upsertInvestment = useFinance((s) => s.upsertInvestment)
  const [name, setName] = useState('')
  const [kind, setKind] = useState<InvestmentKind>('cdb')
  const [invested, setInvested] = useState(0)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setKind(editing.kind)
      setInvested(editing.investedCents)
      setCurrent(editing.currentCents)
    } else {
      setName('')
      setKind('cdb')
      setInvested(0)
      setCurrent(0)
    }
  }, [open, editing])

  async function save() {
    if (!name.trim() || invested <= 0) return
    await upsertInvestment({
      id: editing?.id ?? nanoid(),
      name: name.trim(),
      kind,
      investedCents: invested,
      currentCents: current || invested,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? 'Editar investimento' : 'Novo investimento'}>
      <div className="space-y-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tesouro Selic 2029" />
        </Field>
        <Field label="Tipo">
          <Select options={KINDS} value={kind} onChange={(e) => setKind(e.target.value as InvestmentKind)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Valor investido">
            <MoneyInput value={invested} onChange={setInvested} />
          </Field>
          <Field label="Valor atual">
            <MoneyInput value={current} onChange={setCurrent} />
          </Field>
        </div>
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!name.trim() || invested <= 0}>
          {editing ? 'Salvar' : 'Adicionar investimento'}
        </Button>
      </div>
    </Sheet>
  )
}
