import { useEffect, useRef, useState } from 'react'
import { api, type Overview as OverviewData, type DailyEntry } from '../lib/api'
import GaugeRing from '../components/GaugeRing'
import { MessagesAreaChart, TokensAreaChart, SessionsBarChart, ModelPieChart } from '../components/NexusChart'
import './Overview.css'

const MODEL_COLORS: Record<string, string> = {
  'claude-opus':   'var(--violet)',
  'claude-sonnet': 'var(--sky)',
  'claude-haiku':  'var(--emerald)',
}
const MODEL_LABELS: Record<string, string> = {
  'claude-opus':   'Opus',
  'claude-sonnet': 'Sonnet',
  'claude-haiku':  'Haiku',
}

function fmtTokens(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) el.classList.add('active') },
      { threshold: 0.08 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

function R({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useReveal()
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

export default function Overview() {
  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [daily, setDaily]       = useState<DailyEntry[]>([])
  const [days, setDays]         = useState(30)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([api.stats.overview(days), api.stats.daily(days)])
      .then(([o, d]) => { setOverview(o); setDaily(d) })
      .finally(() => setLoading(false))
  }, [days])

  const period = overview?.period

  return (
    <div className="overview">

      {/* ── Top header ──────────────────────────────────── */}
      <div className="overview__header">
        <div>
          <h1 className="t-display">Overview</h1>
          <p className="t-subhead" style={{ marginTop: 4 }}>Your AI usage at a glance</p>
        </div>
        <div className="overview__period-tabs">
          {[7, 30, 90].map(d => (
            <button
              key={d}
              className={`period-tab ${days === d ? 'period-tab--active' : ''}`}
              onClick={() => setDays(d)}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <div className="spinner" />
        </div>
      ) : (
        <>
          {/* ── Row 1: Current period gauge + key stats ── */}
          <div className="overview__bento">

            {/* Period gauge */}
            <R className="bento-period card card--sky">
              <div className="card-glow card-glow--sky" />
              <div className="bento-period__inner">
                <GaugeRing
                  value={period?.pct ?? 0}
                  size={140} stroke={12}
                  color="var(--sky)"
                  label={`${Math.round(period?.pct ?? 0)}%`}
                  sublabel="used"
                />
                <div className="bento-period__info">
                  <div className="t-label" style={{ color: 'var(--sky)', marginBottom: 8 }}>
                    CURRENT PERIOD
                  </div>
                  <div className="num-lg" style={{ color: 'var(--sky)' }}>
                    {period?.used ?? 0}
                    <span className="num-unit">/ {period?.limit ?? '—'}</span>
                  </div>
                  <div className="t-caption" style={{ marginTop: 6 }}>
                    messages this window
                  </div>
                  <div className="divider" style={{ margin: '14px 0' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="progress-bar">
                      <div
                        className={`progress-bar__fill ${(period?.pct ?? 0) >= 85 ? 'progress-bar__fill--red' : (period?.pct ?? 0) >= 65 ? 'progress-bar__fill--amber' : 'progress-bar__fill--sky'}`}
                        style={{ width: `${period?.pct ?? 0}%` }}
                      />
                    </div>
                    <div className="t-caption">
                      {(period?.limit ?? 0) - (period?.used ?? 0)} remaining
                    </div>
                  </div>
                </div>
              </div>
            </R>

            {/* Messages stat */}
            <R delay={60} className="bento-stat card">
              <div className="bento-stat__label t-label">TOTAL MESSAGES</div>
              <div className="num-xl t-sky" style={{ marginTop: 10 }}>
                {overview?.totalMessages.toLocaleString() ?? 0}
              </div>
              <div className="t-caption" style={{ marginTop: 6 }}>in last {days} days</div>
              <div style={{ marginTop: 'auto', paddingTop: 16 }}>
                <SessionsBarChart data={daily} />
              </div>
            </R>

            {/* Tokens stat */}
            <R delay={120} className="bento-stat card">
              <div className="bento-stat__label t-label">TOTAL TOKENS</div>
              <div style={{ display: 'flex', gap: 20, marginTop: 10 }}>
                <div>
                  <div className="num-md t-sky">{fmtTokens(overview?.totalInput ?? 0)}</div>
                  <div className="t-caption">input</div>
                </div>
                <div style={{ width: 1, background: 'var(--border-2)', alignSelf: 'stretch' }} />
                <div>
                  <div className="num-md t-violet">{fmtTokens(overview?.totalOutput ?? 0)}</div>
                  <div className="t-caption">output</div>
                </div>
              </div>
              <div className="divider" />
              <div className="t-label">RATIO</div>
              <div className="progress-bar" style={{ marginTop: 8 }}>
                <div
                  className="progress-bar__fill progress-bar__fill--violet"
                  style={{
                    width: `${overview && (overview.totalInput + overview.totalOutput) > 0
                      ? (overview.totalOutput / (overview.totalInput + overview.totalOutput)) * 100
                      : 0}%`
                  }}
                />
              </div>
              <div className="t-caption" style={{ marginTop: 6 }}>output share</div>
            </R>

            {/* Cost stat */}
            <R delay={180} className="bento-stat card card--emerald">
              <div className="card-glow card-glow--emerald" />
              <div className="bento-stat__label t-label">ESTIMATED COST</div>
              <div style={{ marginTop: 10 }}>
                <span className="num-xl t-em">${overview?.estimatedCost.toFixed(4) ?? '0.0000'}</span>
              </div>
              <div className="t-caption" style={{ marginTop: 6 }}>API token equivalent · {days}d</div>
              <div className="divider" />
              <div className="t-caption" style={{ color: 'var(--text-3)' }}>
                Based on Anthropic public pricing.<br/>
                Claude Pro is flat $20/month.
              </div>
            </R>

          </div>

          {/* ── Row 2: Activity chart ─────────────────── */}
          <R delay={60}>
            <div className="card overview__chart-card">
              <div className="section-header">
                <span className="t-label">DAILY MESSAGES</span>
                <span className="chip chip--sky">{days}d trend</span>
              </div>
              <MessagesAreaChart data={daily} />
            </div>
          </R>

          {/* ── Row 3: Tokens + Model breakdown ──────── */}
          <div className="overview__row3">
            <R delay={60} className="overview__row3-chart">
              <div className="card" style={{ padding: '22px 24px', height: '100%' }}>
                <div className="section-header">
                  <span className="t-label">TOKEN USAGE</span>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--sky)', display: 'inline-block' }} />
                      <span className="t-caption">Input</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--violet)', display: 'inline-block' }} />
                      <span className="t-caption">Output</span>
                    </span>
                  </div>
                </div>
                <TokensAreaChart data={daily} />
              </div>
            </R>

            <R delay={120} className="overview__row3-model">
              <div className="card" style={{ padding: '22px 24px', height: '100%' }}>
                <div className="section-header">
                  <span className="t-label">MODEL MIX</span>
                </div>
                <ModelPieChart breakdown={overview?.modelBreakdown ?? {}} />
                {/* Legend */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {Object.entries(overview?.modelBreakdown ?? {}).map(([model, count]) => {
                    const total = Object.values(overview?.modelBreakdown ?? {}).reduce((a, b) => a + b, 0)
                    return (
                      <div key={model} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: MODEL_COLORS[model] ?? '#64748b', flexShrink: 0 }} />
                        <span className="t-caption" style={{ flex: 1 }}>{MODEL_LABELS[model] ?? model}</span>
                        <span className="t-mono t-caption">{count}</span>
                        <span className="t-caption" style={{ color: 'var(--text-4)', width: 36, textAlign: 'right' }}>
                          {total > 0 ? Math.round((count / total) * 100) : 0}%
                        </span>
                      </div>
                    )
                  })}
                  {!Object.keys(overview?.modelBreakdown ?? {}).length && (
                    <p className="t-caption" style={{ color: 'var(--text-4)' }}>Log sessions to see model distribution.</p>
                  )}
                </div>
              </div>
            </R>
          </div>

          {/* ── Row 4: Sessions breakdown ─────────────── */}
          <R delay={60}>
            <div className="card overview__sessions-card">
              <div className="section-header">
                <span className="t-label">SESSIONS · {days}d</span>
                <span className="num-md t-sky">{overview?.totalSessions ?? 0}</span>
              </div>
              <div className="overview__session-stats">
                <div className="session-stat">
                  <div className="t-label">AVG MSGS/SESSION</div>
                  <div className="num-md" style={{ marginTop: 6 }}>
                    {overview && overview.totalSessions > 0
                      ? (overview.totalMessages / overview.totalSessions).toFixed(1)
                      : '—'}
                  </div>
                </div>
                <div className="session-stat">
                  <div className="t-label">AVG TOKENS/MSG</div>
                  <div className="num-md" style={{ marginTop: 6 }}>
                    {overview && overview.totalMessages > 0
                      ? fmtTokens(Math.round((overview.totalInput + overview.totalOutput) / overview.totalMessages))
                      : '—'}
                  </div>
                </div>
                <div className="session-stat">
                  <div className="t-label">COST/SESSION</div>
                  <div className="num-md t-em" style={{ marginTop: 6 }}>
                    {overview && overview.totalSessions > 0
                      ? `$${(overview.estimatedCost / overview.totalSessions).toFixed(4)}`
                      : '—'}
                  </div>
                </div>
                <div className="session-stat">
                  <div className="t-label">COST/MESSAGE</div>
                  <div className="num-md t-em" style={{ marginTop: 6 }}>
                    {overview && overview.totalMessages > 0
                      ? `$${(overview.estimatedCost / overview.totalMessages).toFixed(4)}`
                      : '—'}
                  </div>
                </div>
              </div>
            </div>
          </R>
        </>
      )}
    </div>
  )
}
