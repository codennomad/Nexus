import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { PieChart as PieIcon, BarChart3, TrendingUp, CalendarDays } from 'lucide-react'
import { useSnapshot } from '@/features/dashboard/useDashboard'
import { TopBar } from '@/shared/layout/TopBar'
import { Card } from '@/shared/ui'
import { categoryTotals, monthlySeries, dailyFlow } from '@/core/engine'
import { formatBRL, formatCompactBRL, fromCents } from '@/core/domain'
import { CalendarHeatmap } from './CalendarHeatmap'
import { fmtMonthLabel } from '@/shared/lib/date'

const tooltipStyle = {
  background: 'var(--color-s3)',
  border: '1px solid var(--color-border-hi)',
  borderRadius: 12,
  fontSize: 12,
}

export function ReportsPage() {
  const snap = useSnapshot()
  const now = new Date()

  const monthKey = now.toISOString().slice(0, 7)
  const catData = useMemo(
    () =>
      categoryTotals(
        snap.transactions.filter((t) => t.date.slice(0, 7) === monthKey),
        snap.categories
      ).map((c) => ({ name: c.name, value: fromCents(c.totalCents), color: c.color, cents: c.totalCents })),
    [snap, monthKey]
  )

  const months = useMemo(
    () =>
      monthlySeries(snap.transactions, now, 6).map((m) => ({
        label: m.label,
        Receita: fromCents(m.income),
        Despesa: fromCents(m.expense),
        Economia: fromCents(m.net),
      })),
    [snap, now]
  )

  const flow = useMemo(() => dailyFlow(snap.transactions, now), [snap, now])

  return (
    <div className="space-y-6">
      <TopBar title="Relatórios" />

      {/* Pizza — categorias */}
      <Card className="p-5">
        <SectionTitle icon={PieIcon}>Gastos por categoria · {fmtMonthLabel(now)}</SectionTitle>
        {catData.length === 0 ? (
          <Empty />
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2} stroke="none">
                  {catData.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatBRL(Math.round(v * 100))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {catData.slice(0, 6).map((c) => (
                <div key={c.name} className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="flex-1 text-muted">{c.name}</span>
                  <span className="num text-text">{formatBRL(c.cents)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Barras — receita vs despesa */}
      <Card className="p-5">
        <SectionTitle icon={BarChart3}>Receita × Despesa · últimos 6 meses</SectionTitle>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={months} margin={{ top: 8, right: 4, bottom: 0, left: -16 }}>
            <XAxis dataKey="label" tick={{ fill: 'var(--color-faint)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--color-faint)', fontSize: 10 }} axisLine={false} tickLine={false} width={52} tickFormatter={(v: number) => formatCompactBRL(Math.round(v * 100))} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={tooltipStyle} formatter={(v: number) => formatBRL(Math.round(v * 100))} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Receita" fill="var(--color-income)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Despesa" fill="var(--color-expense)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Área — economia mensal */}
      <Card className="p-5">
        <SectionTitle icon={TrendingUp}>Economia líquida por mês</SectionTitle>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={months} margin={{ top: 8, right: 4, bottom: 0, left: -16 }}>
            <defs>
              <linearGradient id="ecoFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" tick={{ fill: 'var(--color-faint)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--color-faint)', fontSize: 10 }} axisLine={false} tickLine={false} width={52} tickFormatter={(v: number) => formatCompactBRL(Math.round(v * 100))} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatBRL(Math.round(v * 100))} />
            <Area type="monotone" dataKey="Economia" stroke="var(--color-accent)" strokeWidth={2} fill="url(#ecoFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Calendário financeiro */}
      <Card className="p-5">
        <SectionTitle icon={CalendarDays}>Calendário financeiro · {fmtMonthLabel(now)}</SectionTitle>
        <CalendarHeatmap flow={flow} ref={now} />
      </Card>
    </div>
  )
}

function SectionTitle({ icon: Icon, children }: { icon: typeof PieIcon; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon size={14} className="text-accent" />
      <span className="section-label">{children}</span>
    </div>
  )
}

function Empty() {
  return <p className="py-10 text-center text-sm text-muted">Sem dados neste período.</p>
}
