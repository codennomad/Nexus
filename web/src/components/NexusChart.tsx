import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import type { DailyEntry } from '../lib/api'

// ── Custom tooltip ─────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label, formatter }: {
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
  formatter?: (v: number, name: string) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="nexus-tooltip">
      <div className="nexus-tooltip__label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="nexus-tooltip__row">
          <span className="nexus-tooltip__dot" style={{ background: p.color }} />
          <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{p.name}:</span>
          <span className="nexus-tooltip__val" style={{ color: p.color }}>
            {formatter ? formatter(p.value, p.name) : p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Area chart: daily messages over time ────────────────────────────────────────
export function MessagesAreaChart({ data }: { data: DailyEntry[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="grad-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={v => v.slice(5)}
          interval="preserveStartEnd"
        />
        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone" dataKey="messages" name="Messages"
          stroke="#38bdf8" strokeWidth={2}
          fill="url(#grad-sky)"
          dot={false} activeDot={{ r: 4, fill: '#38bdf8', strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Area chart: tokens ─────────────────────────────────────────────────────────
export function TokensAreaChart({ data }: { data: DailyEntry[] }) {
  const fmt = (v: number) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : String(v)
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="grad-violet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="grad-sky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" vertical={false} />
        <XAxis
          dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={v => v.slice(5)} interval="preserveStartEnd"
        />
        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
        <Tooltip content={<CustomTooltip formatter={v => fmt(v)} />} />
        <Area type="monotone" dataKey="input" name="Input tokens"
          stroke="#38bdf8" strokeWidth={1.5} fill="url(#grad-sky2)"
          dot={false} activeDot={{ r: 3, strokeWidth: 0 }} />
        <Area type="monotone" dataKey="output" name="Output tokens"
          stroke="#a78bfa" strokeWidth={1.5} fill="url(#grad-violet)"
          dot={false} activeDot={{ r: 3, strokeWidth: 0 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Bar chart: daily sessions ──────────────────────────────────────────────────
export function SessionsBarChart({ data }: { data: DailyEntry[] }) {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barSize={6}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 9 }}
          axisLine={false} tickLine={false}
          tickFormatter={v => v.slice(5)} interval="preserveStartEnd" />
        <YAxis tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="sessions" name="Sessions" fill="#34d399" radius={[3,3,0,0]} opacity={0.8} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Cost bar chart ─────────────────────────────────────────────────────────────
export function CostBarChart({ data }: { data: DailyEntry[] }) {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barSize={6}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 9 }}
          axisLine={false} tickLine={false}
          tickFormatter={v => v.slice(5)} interval="preserveStartEnd" />
        <YAxis tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false}
          tickFormatter={v => `$${v.toFixed(2)}`} />
        <Tooltip content={<CustomTooltip formatter={v => `$${v.toFixed(4)}`} />} />
        <Bar dataKey="cost" name="Est. cost" fill="#fbbf24" radius={[3,3,0,0]} opacity={0.8} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Model pie chart ────────────────────────────────────────────────────────────
const MODEL_COLORS: Record<string, string> = {
  'claude-opus':   '#a78bfa',
  'claude-sonnet': '#38bdf8',
  'claude-haiku':  '#34d399',
}

export function ModelPieChart({ breakdown }: { breakdown: Record<string, number> }) {
  const data = Object.entries(breakdown).map(([name, value]) => ({ name, value }))
  if (!data.length) return <div className="empty-state"><span>No data yet</span></div>
  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie
          data={data} dataKey="value"
          cx="50%" cy="50%"
          innerRadius={45} outerRadius={70}
          paddingAngle={3} strokeWidth={0}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={MODEL_COLORS[entry.name] ?? '#64748b'} />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const p = payload[0]
            return (
              <div className="nexus-tooltip">
                <div className="nexus-tooltip__row">
                  <span className="nexus-tooltip__dot" style={{ background: MODEL_COLORS[String(p.name)] ?? '#64748b' }} />
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{p.name}:</span>
                  <span className="nexus-tooltip__val">{Number(p.value).toLocaleString()} msgs</span>
                </div>
              </div>
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
