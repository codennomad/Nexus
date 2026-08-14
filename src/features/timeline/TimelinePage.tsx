import { useMemo } from 'react'
import { GitCommitHorizontal } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { usePeriod } from '@/app/store/period'
import { isSameMonth } from '@/core/engine'
import { TopBar } from '@/shared/layout/TopBar'
import { MonthNav } from '@/shared/layout/MonthNav'
import { Card, EmptyState } from '@/shared/ui'
import {
  categoryIcon,
  formatSigned,
  formatBRL,
  METHOD_LABEL,
  type Transaction,
} from '@/core/domain'
import { fmtDayHeader, fmtTimeAgo } from '@/shared/lib/date'
import { cn } from '@/shared/lib/cn'

export function TimelinePage() {
  const { transactions, categories, wallets } = useFinance()
  const selectedMonth = usePeriod((s) => s.selectedMonth)
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const walletMap = useMemo(() => new Map(wallets.map((w) => [w.id, w])), [wallets])

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>()
    for (const t of transactions) {
      if (!isSameMonth(t.date, selectedMonth)) continue
      const day = t.date.slice(0, 10)
      if (!map.has(day)) map.set(day, [])
      map.get(day)!.push(t)
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [transactions, selectedMonth])

  return (
    <div>
      <TopBar title="Timeline" />
      <MonthNav />

      {groups.length === 0 ? (
        <Card>
          <EmptyState icon={GitCommitHorizontal} title="Sem eventos ainda" />
        </Card>
      ) : (
        <div className="space-y-6">
          {groups.map(([day, txs]) => (
            <div key={day}>
              <div className="mb-3 flex items-center gap-2">
                <span className="section-label capitalize">{fmtDayHeader(day)}</span>
                <span className="h-px flex-1 bg-[var(--color-border)]" />
              </div>
              <div className="relative ml-2 space-y-1 border-l border-[var(--color-border)] pl-6">
                {txs.map((tx) => {
                  const cat = catMap.get(tx.categoryId)
                  const Icon = categoryIcon(cat?.icon ?? (tx.type === 'transfer' ? 'transfer' : 'other'))
                  const color =
                    tx.type === 'income'
                      ? 'var(--color-income)'
                      : tx.type === 'expense'
                        ? 'var(--color-expense)'
                        : 'var(--color-accent)'
                  const wallet = walletMap.get(tx.walletId)
                  const toWallet = tx.toWalletId ? walletMap.get(tx.toWalletId) : undefined
                  return (
                    <div key={tx.id} className="group relative flex items-center gap-3 py-2">
                      {/* node */}
                      <span
                        className="absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full ring-4 ring-[var(--color-void)]"
                        style={{ backgroundColor: `${color}22`, color }}
                      >
                        <Icon size={12} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 truncate text-sm text-text">
                          <span className="truncate">
                            {tx.description || cat?.name || 'Transferência'}
                          </span>
                          {tx.status === 'pending' && (
                            <span className="shrink-0 rounded-md border border-warn/30 bg-warn/10 px-1.5 py-0.5 text-[10px] font-medium text-warn">
                              A pagar
                            </span>
                          )}
                        </p>
                        <p className="truncate text-[11px] text-muted">
                          {tx.type === 'transfer'
                            ? `${wallet?.name} → ${toWallet?.name}`
                            : `${cat?.name ?? 'Outros'} · ${METHOD_LABEL[tx.method]}`}
                          {' · '}
                          {fmtTimeAgo(tx.createdAt)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'num shrink-0 text-sm font-semibold',
                          tx.status === 'pending' && 'opacity-50',
                          tx.type === 'income'
                            ? 'text-income'
                            : tx.type === 'expense'
                              ? 'text-expense'
                              : 'text-muted'
                        )}
                      >
                        {tx.type === 'transfer'
                          ? `↔ ${formatBRL(tx.amountCents)}`
                          : formatSigned(tx.type === 'expense' ? -tx.amountCents : tx.amountCents)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
