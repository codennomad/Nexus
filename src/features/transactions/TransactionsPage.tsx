import { useMemo, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { usePeriod } from '@/app/store/period'
import { isSameMonth } from '@/core/engine'
import { TopBar } from '@/shared/layout/TopBar'
import { MonthNav } from '@/shared/layout/MonthNav'
import { Card, EmptyState } from '@/shared/ui'
import { TransactionRow } from './TransactionRow'
import { fmtDayHeader } from '@/shared/lib/date'
import { formatSigned, type Transaction, type TransactionType } from '@/core/domain'
import { cn } from '@/shared/lib/cn'

const FILTERS: { value: TransactionType | 'all'; label: string }[] = [
  { value: 'all', label: 'Tudo' },
  { value: 'expense', label: 'Despesas' },
  { value: 'income', label: 'Receitas' },
  { value: 'transfer', label: 'Transfer.' },
]

export function TransactionsPage() {
  const { transactions, categories, wallets, deleteTransaction, settleTransaction } = useFinance()
  const selectedMonth = usePeriod((s) => s.selectedMonth)
  const [filter, setFilter] = useState<TransactionType | 'all'>('all')
  const [q, setQ] = useState('')

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const walletMap = useMemo(() => new Map(wallets.map((w) => [w.id, w])), [wallets])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return transactions.filter((t) => {
      if (!isSameMonth(t.date, selectedMonth)) return false
      if (filter !== 'all' && t.type !== filter) return false
      if (!term) return true
      const cat = catMap.get(t.categoryId)
      return (
        t.description.toLowerCase().includes(term) ||
        cat?.name.toLowerCase().includes(term) ||
        t.tags.some((tag) => tag.toLowerCase().includes(term))
      )
    })
  }, [transactions, filter, q, catMap, selectedMonth])

  const groups = useMemo(() => groupByDay(filtered), [filtered])

  return (
    <div>
      <TopBar title="Transações" />
      <MonthNav />

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 rounded-xl bg-s2 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                filter === f.value ? 'bg-s4 text-text' : 'text-muted hover:text-text'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filtrar por descrição, categoria ou tag…"
          className="h-10 flex-1 rounded-xl border border-[var(--color-border)] bg-s2 px-4 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
        />
      </div>

      {groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={ArrowLeftRight}
            title="Nenhuma transação"
            description="Toque no botão + para fazer seu primeiro lançamento."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {groups.map(([day, txs]) => (
            <Card key={day} className="p-3">
              <div className="mb-1 flex items-center justify-between px-2">
                <span className="section-label capitalize">{fmtDayHeader(day)}</span>
                <span className="num text-[11px] text-muted">{formatSigned(dayNet(txs))}</span>
              </div>
              <div className="divide-y divide-[var(--color-border)]">
                {txs.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    tx={tx}
                    category={catMap.get(tx.categoryId)}
                    wallet={walletMap.get(tx.walletId)}
                    toWallet={tx.toWalletId ? walletMap.get(tx.toWalletId) : undefined}
                    onDelete={deleteTransaction}
                    onSettle={settleTransaction}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function groupByDay(txs: Transaction[]): [string, Transaction[]][] {
  const map = new Map<string, Transaction[]>()
  for (const t of txs) {
    const day = t.date.slice(0, 10)
    if (!map.has(day)) map.set(day, [])
    map.get(day)!.push(t)
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
}

function dayNet(txs: Transaction[]): number {
  return txs.reduce((acc, t) => {
    if (t.type === 'income') return acc + t.amountCents
    if (t.type === 'expense') return acc - t.amountCents
    return acc
  }, 0)
}
