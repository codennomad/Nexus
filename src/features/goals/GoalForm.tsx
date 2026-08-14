import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useFinance } from '@/app/store/finance'
import { Sheet, Button, Field, Input, MoneyInput, Select } from '@/shared/ui'
import type { Goal } from '@/core/domain'

const ICONS = [
  { value: 'savings', label: 'Reserva' },
  { value: 'travel', label: 'Viagem' },
  { value: 'tech', label: 'Tecnologia' },
  { value: 'transport', label: 'Carro' },
  { value: 'home', label: 'Casa' },
  { value: 'gift', label: 'Presente' },
]
const COLORS = ['#34d399', '#8b7dff', '#60a5fa', '#fbbf24', '#fb7185', '#2dd4bf']

export function GoalForm({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Goal | null
}) {
  const upsertGoal = useFinance((s) => s.upsertGoal)
  const [name, setName] = useState('')
  const [target, setTarget] = useState(0)
  const [saved, setSaved] = useState(0)
  const [deadline, setDeadline] = useState('')
  const [icon, setIcon] = useState('savings')
  const [color, setColor] = useState(COLORS[0])

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setTarget(editing.targetCents)
      setSaved(editing.savedCents)
      setDeadline(editing.deadline ?? '')
      setIcon(editing.icon)
      setColor(editing.color)
    } else {
      setName('')
      setTarget(0)
      setSaved(0)
      setDeadline('')
      setIcon('savings')
      setColor(COLORS[0])
    }
  }, [open, editing])

  async function save() {
    if (!name.trim() || target <= 0) return
    await upsertGoal({
      id: editing?.id ?? nanoid(),
      name: name.trim(),
      targetCents: target,
      savedCents: saved,
      deadline: deadline || undefined,
      icon,
      color,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? 'Editar meta' : 'Nova meta'}>
      <div className="space-y-4">
        <Field label="Objetivo">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Reserva de emergência" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Meta">
            <MoneyInput value={target} onChange={setTarget} />
          </Field>
          <Field label="Já guardado">
            <MoneyInput value={saved} onChange={setSaved} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ícone">
            <Select options={ICONS} value={icon} onChange={(e) => setIcon(e.target.value)} />
          </Field>
          <Field label="Prazo (opcional)">
            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </Field>
        </div>
        <Field label="Cor">
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} className="h-8 w-8 rounded-full transition-all" style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }} aria-label={c} />
            ))}
          </div>
        </Field>
        <Button variant="primary" size="lg" className="w-full" onClick={save} disabled={!name.trim() || target <= 0}>
          {editing ? 'Salvar' : 'Criar meta'}
        </Button>
      </div>
    </Sheet>
  )
}
