import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import * as Dialog from '@radix-ui/react-dialog'
import { Search } from 'lucide-react'
import { useUI } from '@/app/store/ui'
import { useFinance } from '@/app/store/finance'
import { categoryIcon, formatSigned, METHOD_LABEL } from '@/core/domain'
import { fmtDate } from '@/shared/lib/date'
import { cn } from '@/shared/lib/cn'

export function GlobalSearch() {
  const { searchOpen, setSearchOpen } = useUI()
  const { transactions, categories } = useFinance()
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setSearchOpen])

  useEffect(() => {
    if (!searchOpen) setQ('')
  }, [searchOpen])

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return transactions.slice(0, 8)
    return transactions
      .filter((t) => {
        const cat = catMap.get(t.categoryId)
        return (
          t.description.toLowerCase().includes(term) ||
          cat?.name.toLowerCase().includes(term) ||
          t.tags.some((tag) => tag.toLowerCase().includes(term)) ||
          METHOD_LABEL[t.method].toLowerCase().includes(term)
        )
      })
      .slice(0, 20)
  }, [q, transactions, catMap])

  return (
    <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="glass-panel fixed left-1/2 top-24 z-50 w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-[var(--color-border-hi)] focus:outline-none">
          <Dialog.Title className="sr-only">Busca global</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4">
            <Search size={18} className="text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar transações, categorias, tags…"
              className="h-14 flex-1 bg-transparent text-sm text-text placeholder:text-faint focus:outline-none"
            />
          </div>
          <div className="scroll-area max-h-[50vh] overflow-y-auto p-2">
            {results.length === 0 && (
              <p className="px-3 py-8 text-center text-sm text-muted">Nada encontrado.</p>
            )}
            {results.map((t) => {
              const cat = catMap.get(t.categoryId)
              const Icon = categoryIcon(cat?.icon ?? 'other')
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSearchOpen(false)
                    navigate('/transacoes')
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                    style={{ backgroundColor: `${cat?.color ?? '#94a3b8'}22`, color: cat?.color }}
                  >
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-text">
                      {t.description || cat?.name}
                    </span>
                    <span className="block text-[11px] text-muted">
                      {cat?.name} · {fmtDate(t.date)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'num shrink-0 text-sm font-semibold',
                      t.type === 'income' ? 'text-income' : t.type === 'expense' ? 'text-expense' : 'text-muted'
                    )}
                  >
                    {formatSigned(t.type === 'expense' ? -t.amountCents : t.type === 'income' ? t.amountCents : 0)}
                  </span>
                </button>
              )
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
