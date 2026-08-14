import {
  Wallet,
  Coins,
  Lock,
  TrendingDown,
  TrendingUp,
  PiggyBank,
  Landmark,
  Gem,
  CalendarClock,
  Flame,
  Crown,
  Activity,
} from 'lucide-react'
import { useDashboard } from './useDashboard'
import { CashflowChart } from './CashflowChart'
import { InsightStrip } from './InsightStrip'
import { TopBar } from '@/shared/layout/TopBar'
import { MonthNav } from '@/shared/layout/MonthNav'
import { usePeriod } from '@/app/store/period'
import { StatCard, Card } from '@/shared/ui'
import { formatBRL, categoryIcon } from '@/core/domain'
import { fmtMonthLabel, daysUntilDay } from '@/shared/lib/date'

export function DashboardPage() {
  const { metrics: m, insights, flow, catTotals } = useDashboard()
  const now = usePeriod((s) => s.selectedMonth)

  return (
    <div className="space-y-6">
      <TopBar title="Dashboard" />
      <MonthNav />

      {/* Hero — Saldo + Livre */}
      <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="animate-fade-up relative overflow-hidden p-5">
          <div className="glow-accent pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/10 blur-2xl" />
          <span className="section-label">Saldo atual</span>
          <p className="num mt-2 text-4xl font-semibold tracking-tight gradient-text">
            {formatBRL(m.saldoAtual)}
          </p>
          <p className="mt-2 text-xs capitalize text-muted">{fmtMonthLabel(now)}</p>
        </Card>
        <Card className="animate-fade-up p-5">
          <span className="section-label">Dinheiro livre</span>
          <p
            className="num mt-2 text-4xl font-semibold tracking-tight"
            style={{ color: m.dinheiroLivre >= 0 ? 'var(--color-income)' : 'var(--color-expense)' }}
          >
            {formatBRL(m.dinheiroLivre)}
          </p>
          <p className="mt-2 text-xs text-muted">
            após {formatBRL(m.saldoComprometido)} comprometidos
          </p>
        </Card>
      </div>

      <InsightStrip insights={insights} />

      {/* Cashflow chart */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-accent" />
            <span className="section-label">Fluxo de caixa · {fmtMonthLabel(now)}</span>
          </div>
        </div>
        <CashflowChart flow={flow} />
      </Card>

      {/* KPI grid */}
      <div className="stagger grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Receitas"
          value={formatBRL(m.receitasMes)}
          icon={TrendingUp}
          accent="var(--color-income)"
          delta={pctDelta(m.receitasMes, m.receitasMesAnterior)}
          deltaGoodWhenUp
        />
        <StatCard
          label="Despesas"
          value={formatBRL(m.despesasMes)}
          icon={TrendingDown}
          accent="var(--color-expense)"
          delta={m.variacaoDespesaPct}
          deltaGoodWhenUp={false}
        />
        <StatCard
          label="Economia"
          value={formatBRL(m.economiaMes)}
          icon={PiggyBank}
          accent={m.economiaMes >= 0 ? 'var(--color-income)' : 'var(--color-expense)'}
        />
        <StatCard
          label="Comprometido"
          value={formatBRL(m.saldoComprometido)}
          icon={Lock}
          accent="var(--color-warn)"
        />
        <StatCard label="Investimentos" value={formatBRL(m.investimentos)} icon={Gem} accent="#fbbf24" />
        <StatCard label="Reserva" value={formatBRL(m.reserva)} icon={PiggyBank} accent="#2dd4bf" />
        <StatCard
          label="Patrimônio"
          value={formatBRL(m.patrimonio)}
          icon={Landmark}
          accent="var(--color-accent)"
        />
        <StatCard
          label="Média diária"
          value={formatBRL(m.mediaDiaria)}
          icon={Coins}
          hint="de gasto"
          accent="#94a3b8"
        />
      </div>

      {/* Highlights + category breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            label="Previsão fim do mês"
            value={formatBRL(m.previsaoEconomiaMes)}
            icon={CalendarClock}
            hint={m.previsaoEconomiaMes >= 0 ? 'economia projetada' : 'déficit projetado'}
            accent={m.previsaoEconomiaMes >= 0 ? 'var(--color-income)' : 'var(--color-expense)'}
          />
          <StatCard
            label="Maior gasto"
            value={m.maiorGasto ? formatBRL(m.maiorGasto.amountCents) : '—'}
            icon={Flame}
            hint={m.maiorGasto?.description || 'sem gastos'}
            accent="var(--color-expense)"
          />
          <StatCard
            label="Categoria campeã"
            value={m.categoriaCampea?.name ?? '—'}
            icon={Crown}
            hint={m.categoriaCampea ? formatBRL(m.categoriaCampea.totalCents) : ''}
            accent={m.categoriaCampea?.color ?? 'var(--color-accent)'}
          />
          <StatCard
            label="Próxima conta"
            value={m.proximaConta ? formatBRL(m.proximaConta.amountCents) : '—'}
            icon={Wallet}
            hint={
              m.proximaConta
                ? `${m.proximaConta.name} · ${daysUntilDay(m.proximaConta.dueDay, now)}d`
                : 'nada a vencer'
            }
            accent="var(--color-warn)"
          />
        </div>

        {/* Onde o dinheiro está indo */}
        <Card className="p-5">
          <span className="section-label">Para onde vai o dinheiro</span>
          <div className="mt-4 space-y-3">
            {catTotals.slice(0, 6).map((c) => {
              const Icon = categoryIcon(c.icon)
              const max = catTotals[0]?.totalCents || 1
              const pct = (c.totalCents / max) * 100
              return (
                <div key={c.categoryId} className="flex items-center gap-3">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{ backgroundColor: `${c.color}22`, color: c.color }}
                  >
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-text">{c.name}</span>
                      <span className="num text-muted">{formatBRL(c.totalCents)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: c.color }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
            {catTotals.length === 0 && (
              <p className="py-6 text-center text-sm text-muted">Nenhum gasto neste mês ainda.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function pctDelta(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / Math.abs(previous)) * 100
}
