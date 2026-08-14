import { useState } from 'react'
import { Plus, TrendingUp, Pencil, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, EmptyState } from '@/shared/ui'
import { InvestmentForm } from './InvestmentForm'
import {
  formatBRL,
  formatSigned,
  INVESTMENT_KIND_LABEL,
  investmentProfit,
  investmentReturn,
  type Investment,
} from '@/core/domain'
import { cn } from '@/shared/lib/cn'

export function InvestmentsPage() {
  const { investments, removeInvestment } = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Investment | null>(null)

  const invested = investments.reduce((a, i) => a + i.investedCents, 0)
  const current = investments.reduce((a, i) => a + i.currentCents, 0)
  const profit = current - invested
  const pct = invested > 0 ? (profit / invested) * 100 : 0

  return (
    <div>
      <TopBar title="Investimentos" />

      <Card className="mb-4 p-5">
        <span className="section-label">Patrimônio investido</span>
        <p className="num mt-1 text-3xl font-semibold gradient-text">{formatBRL(current)}</p>
        <div className="mt-2 flex items-center gap-3 text-sm">
          <span className="text-muted">investido {formatBRL(invested)}</span>
          <span className={cn('num inline-flex items-center gap-0.5 font-semibold', profit >= 0 ? 'text-income' : 'text-expense')}>
            {profit >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {formatSigned(profit)} ({pct.toFixed(1).replace('.', ',')}%)
          </span>
        </div>
      </Card>

      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Novo investimento
        </Button>
      </div>

      {investments.length === 0 ? (
        <Card>
          <EmptyState icon={TrendingUp} title="Nenhum investimento" description="Cadastre CDB, Tesouro, ações, cripto ou fundos." />
        </Card>
      ) : (
        <Card className="divide-y divide-[var(--color-border)] p-2">
          {investments.map((inv) => {
            const p = investmentProfit(inv)
            const r = investmentReturn(inv)
            return (
              <div key={inv.id} className="group flex items-center gap-3 px-2 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fbbf24]/15 text-[#fbbf24]">
                  <TrendingUp size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-text">{inv.name}</p>
                  <p className="text-[11px] text-muted">{INVESTMENT_KIND_LABEL[inv.kind]} · investido {formatBRL(inv.investedCents)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="num text-sm font-semibold text-text">{formatBRL(inv.currentCents)}</p>
                  <p className={cn('num text-[11px] font-medium', p >= 0 ? 'text-income' : 'text-expense')}>
                    {formatSigned(p)} · {r.toFixed(1).replace('.', ',')}%
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button onClick={() => { setEditing(inv); setFormOpen(true) }} className="rounded-lg p-1.5 text-faint opacity-0 hover:bg-white/5 hover:text-text group-hover:opacity-100">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => confirm(`Excluir ${inv.name}?`) && removeInvestment(inv.id)} className="rounded-lg p-1.5 text-faint opacity-0 hover:bg-expense/10 hover:text-expense group-hover:opacity-100">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </Card>
      )}

      <InvestmentForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  )
}
