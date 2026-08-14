import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { fromCents, formatCompactBRL, formatBRL } from '@/core/domain'
import type { DayFlow } from '@/core/engine'

interface Props {
  flow: DayFlow[]
}

export function CashflowChart({ flow }: Props) {
  const data = flow.map((d) => ({
    label: d.label,
    net: fromCents(d.net),
    income: fromCents(d.income),
    expense: fromCents(d.expense),
  }))

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id="netFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="label"
          tick={{ fill: 'var(--color-faint)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval={4}
        />
        <YAxis
          tick={{ fill: 'var(--color-faint)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          width={56}
          tickFormatter={(v: number) => formatCompactBRL(Math.round(v * 100))}
        />
        <ReferenceLine y={0} stroke="var(--color-border-hi)" strokeDasharray="3 3" />
        <Tooltip
          cursor={{ stroke: 'var(--color-border-hi)' }}
          contentStyle={{
            background: 'var(--color-s3)',
            border: '1px solid var(--color-border-hi)',
            borderRadius: 12,
            fontSize: 12,
          }}
          labelStyle={{ color: 'var(--color-muted)' }}
          formatter={(v: number, name) => [formatBRL(Math.round(v * 100)), labelFor(name)]}
          labelFormatter={(l) => `Dia ${l}`}
        />
        <Area
          type="monotone"
          dataKey="net"
          stroke="var(--color-accent)"
          strokeWidth={2}
          fill="url(#netFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function labelFor(name: unknown): string {
  if (name === 'net') return 'Saldo do dia'
  if (name === 'income') return 'Receita'
  if (name === 'expense') return 'Despesa'
  return String(name)
}
