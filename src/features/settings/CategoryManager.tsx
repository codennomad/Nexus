import { useMemo, useState } from 'react'
import { nanoid } from 'nanoid'
import { Plus, Trash2 } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { categoryIcon, type CategoryKind } from '@/core/domain'
import { Sheet, Button } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'

const COLORS = ['#8b7dff', '#34d399', '#2dd4bf', '#fbbf24', '#60a5fa', '#fb7185', '#f472b6', '#818cf8', '#f87171']

const ICON_OPTIONS: { key: string; label: string }[] = [
  { key: 'market', label: 'Mercado' },
  { key: 'restaurant', label: 'Restaurante' },
  { key: 'transport', label: 'Transporte' },
  { key: 'home', label: 'Casa' },
  { key: 'leisure', label: 'Lazer' },
  { key: 'health', label: 'Saúde' },
  { key: 'education', label: 'Educação' },
  { key: 'tech', label: 'Tecnologia' },
  { key: 'subscription', label: 'Assinaturas' },
  { key: 'bill', label: 'Contas' },
  { key: 'travel', label: 'Viagem' },
  { key: 'gift', label: 'Presente' },
  { key: 'investment', label: 'Investimentos' },
  { key: 'salary', label: 'Salário' },
  { key: 'freelance', label: 'Freelance' },
  { key: 'savings', label: 'Reserva' },
  { key: 'other', label: 'Outros' },
]

export function CategoryManager({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { categories, upsertCategory, removeCategory } = useFinance()

  const [name, setName] = useState('')
  const [kind, setKind] = useState<CategoryKind>('expense')
  const [color, setColor] = useState(COLORS[0])
  const [icon, setIcon] = useState('other')

  const grouped = useMemo(
    () => ({
      expense: categories.filter((c) => c.kind === 'expense'),
      income: categories.filter((c) => c.kind === 'income'),
    }),
    [categories]
  )

  async function add() {
    const trimmed = name.trim()
    if (!trimmed) return
    await upsertCategory({ id: `cat-${nanoid(8)}`, name: trimmed, icon, color, kind })
    setName('')
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Categorias">
      {/* Add form */}
      <div className="mb-5 rounded-xl border border-[var(--color-border)] bg-s2 p-3">
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-void/40 p-1">
          {(['expense', 'income'] as CategoryKind[]).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={cn(
                'rounded-md py-1.5 text-xs font-medium transition-all',
                kind === k ? 'bg-s4 text-text shadow' : 'text-muted hover:text-text'
              )}
            >
              {k === 'expense' ? 'Despesa' : 'Receita'}
            </button>
          ))}
        </div>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Nome da categoria (ex.: Yumi)"
          className="mb-3 h-11 w-full rounded-xl border border-[var(--color-border)] bg-void/40 px-4 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
        />

        <span className="section-label">Ícone</span>
        <select
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="mb-3 mt-1.5 h-10 w-full rounded-xl border border-[var(--color-border)] bg-void/40 px-3 text-sm text-text focus:border-accent focus:outline-none"
        >
          {ICON_OPTIONS.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>

        <span className="section-label">Cor</span>
        <div className="mb-3 mt-1.5 flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Cor ${c}`}
              className={cn(
                'h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-[var(--color-s2)] transition-all',
                color === c ? 'ring-white/70' : 'ring-transparent'
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <Button variant="primary" size="md" className="w-full" disabled={!name.trim()} onClick={add}>
          <Plus size={16} /> Adicionar categoria
        </Button>
      </div>

      {/* Existing lists */}
      <CategoryList title="Despesas" items={grouped.expense} onRemove={removeCategory} />
      <CategoryList title="Receitas" items={grouped.income} onRemove={removeCategory} />
    </Sheet>
  )
}

function CategoryList({
  title,
  items,
  onRemove,
}: {
  title: string
  items: { id: string; name: string; icon: string; color: string }[]
  onRemove: (id: string) => void
}) {
  if (items.length === 0) return null
  return (
    <div className="mb-4">
      <span className="section-label">{title}</span>
      <div className="mt-2 space-y-1">
        {items.map((c) => {
          const Icon = categoryIcon(c.icon)
          return (
            <div key={c.id} className="group flex items-center gap-3 rounded-lg px-1 py-1.5">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                style={{ backgroundColor: `${c.color}22`, color: c.color }}
              >
                <Icon size={15} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-text">{c.name}</span>
              <button
                onClick={() => onRemove(c.id)}
                className="shrink-0 rounded-lg p-1.5 text-faint opacity-0 transition-all hover:bg-expense/10 hover:text-expense group-hover:opacity-100"
                aria-label={`Excluir ${c.name}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
