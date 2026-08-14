import { useEffect, useState } from 'react'
import { api, type Session, type DailyEntry } from '../lib/api'
import { TokensAreaChart, CostBarChart, ModelPieChart } from '../components/NexusChart'
import './Claude.css'

const MODELS = [
  { value: 'claude-opus',   label: 'Claude Opus',   color: 'var(--violet)' },
  { value: 'claude-sonnet', label: 'Claude Sonnet', color: 'var(--sky)'    },
  { value: 'claude-haiku',  label: 'Claude Haiku',  color: 'var(--emerald)'},
]

const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'claude-opus':   { input: 15,   output: 75 },
  'claude-sonnet': { input: 3,    output: 15 },
  'claude-haiku':  { input: 0.80, output: 4  },
}

function estimateCost(s: Session) {
  const p = MODEL_PRICING[s.model] ?? MODEL_PRICING['claude-sonnet']
  return (s.inputTokens * p.input + s.outputTokens * p.output) / 1_000_000
}

function fmtTs(d: string) {
  return new Date(d).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function fmtTokens(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="card claude__stat">
      <div className="t-label">{label}</div>
      <div className="num-lg" style={{ marginTop: 8, color: color ?? 'var(--text-1)' }}>{value}</div>
      {sub && <div className="t-caption" style={{ marginTop: 4, color: 'var(--text-4)' }}>{sub}</div>}
    </div>
  )
}

export default function Claude() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [daily, setDaily]       = useState<DailyEntry[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving]     = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const [model, setModel]               = useState('claude-sonnet')
  const [messages, setMessages]         = useState('1')
  const [inputTokens, setInputTokens]   = useState('')
  const [outputTokens, setOutputTokens] = useState('')
  const [topic, setTopic]               = useState('')

  function load() {
    return Promise.all([api.sessions.list(90), api.stats.daily(30)])
      .then(([s, d]) => { setSessions(s); setDaily(d) })
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.sessions.create({
        model: model as Session['model'],
        messages: Number(messages),
        inputTokens: inputTokens ? Number(inputTokens) : undefined,
        outputTokens: outputTokens ? Number(outputTokens) : undefined,
        topic: topic || null,
      })
      setShowForm(false)
      setMessages('1'); setInputTokens(''); setOutputTokens(''); setTopic('')
      await load()
    } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    setDeleteId(id)
    try { await api.sessions.delete(id); await load() }
    finally { setDeleteId(null) }
  }

  // Aggregates
  const totalInput   = sessions.reduce((s, x) => s + x.inputTokens, 0)
  const totalOutput  = sessions.reduce((s, x) => s + x.outputTokens, 0)
  const totalTokens  = totalInput + totalOutput
  const totalCost    = sessions.reduce((s, x) => s + estimateCost(x), 0)
  const totalMsgs    = sessions.reduce((s, x) => s + x.messages, 0)

  // Model breakdown for pie
  const modelBreakdown = sessions.reduce<Record<string, number>>((acc, s) => {
    acc[s.model] = (acc[s.model] ?? 0) + s.inputTokens + s.outputTokens
    return acc
  }, {})

  // Sessions from extension vs manual
  const autoSessions   = sessions.filter(s => s.inputTokens > 0 || s.outputTokens > 0)
  const hasExtension   = autoSessions.length > 0

  return (
    <div className="claude-page">

      <div className="claude__header">
        <div>
          <h1 className="t-display">Claude Pro</h1>
          <p className="t-subhead" style={{ marginTop: 4 }}>Tokens reais · custo estimado · 90 dias</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {hasExtension && (
            <span className="chip chip--emerald">
              <span className="status-dot status-dot--ok" /> Extensão ativa
            </span>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancelar' : '+ Manual'}
          </button>
        </div>
      </div>

      {/* Extension notice */}
      {!hasExtension && (
        <div className="info-banner--claude">
          <strong>Instala a extensão Chrome</strong> para captura automática de tokens —
          carrega a pasta <code>NEXUS/extension/</code> em <code>chrome://extensions</code> com Developer Mode ativo.
          Depois usa normalmente o claude.ai e tudo aparece aqui automaticamente.
        </div>
      )}

      {/* ── Manual form ─────────────────────────────────── */}
      {showForm && (
        <div className="card claude__form">
          <div className="t-label" style={{ marginBottom: 16, color: 'var(--sky)' }}>LOG MANUAL</div>
          <form onSubmit={handleSubmit} className="claude__form-inner">
            <div className="claude__form-row">
              <div className="claude__form-field">
                <label className="input-label">Modelo</label>
                <select className="select" value={model} onChange={e => setModel(e.target.value)}>
                  {MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </div>
              <div className="claude__form-field">
                <label className="input-label">Mensagens</label>
                <input className="input" type="number" min="1" required
                  value={messages} onChange={e => setMessages(e.target.value)} placeholder="1" />
              </div>
            </div>
            <div className="claude__form-row">
              <div className="claude__form-field">
                <label className="input-label">Tokens input</label>
                <input className="input" type="number" min="0"
                  value={inputTokens} onChange={e => setInputTokens(e.target.value)} placeholder="0" />
              </div>
              <div className="claude__form-field">
                <label className="input-label">Tokens output</label>
                <input className="input" type="number" min="0"
                  value={outputTokens} onChange={e => setOutputTokens(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div>
              <label className="input-label">Tópico <span style={{ color: 'var(--text-4)' }}>(opcional)</span></label>
              <input className="input" type="text" value={topic} onChange={e => setTopic(e.target.value)}
                placeholder="e.g. React debugging, análise de dados…" />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Stats row ───────────────────────────────────── */}
      <div className="claude__stats">
        <StatCard label="SESSÕES · 90d"      value={String(sessions.length)} />
        <StatCard label="MENSAGENS · 90d"    value={totalMsgs.toLocaleString()} />
        <StatCard label="INPUT TOKENS · 90d" value={fmtTokens(totalInput)}   color="var(--sky)" />
        <StatCard label="OUTPUT TOKENS · 90d" value={fmtTokens(totalOutput)} color="var(--violet)" />
        <StatCard label="TOTAL TOKENS · 90d" value={fmtTokens(totalTokens)} />
        <StatCard
          label="CUSTO ESTIMADO · 90d"
          value={`$${totalCost < 0.01 ? totalCost.toFixed(4) : totalCost.toFixed(2)}`}
          sub="baseado no pricing Anthropic"
          color="var(--emerald)"
        />
      </div>

      {/* ── Charts ──────────────────────────────────────── */}
      {sessions.length > 0 && (
        <div className="claude__charts">
          <div className="card" style={{ padding: '22px 24px', gridColumn: 'span 2' }}>
            <div className="section-header" style={{ marginBottom: 16 }}>
              <span className="t-label">TOKENS POR DIA · 30d</span>
              <div style={{ display: 'flex', gap: 12 }}>
                <span className="t-caption"><span style={{ color: 'var(--sky)' }}>●</span> Input</span>
                <span className="t-caption"><span style={{ color: 'var(--violet)' }}>●</span> Output</span>
              </div>
            </div>
            <TokensAreaChart data={daily} />
          </div>

          <div className="card" style={{ padding: '22px 24px' }}>
            <div className="section-header" style={{ marginBottom: 16 }}>
              <span className="t-label">CUSTO DIÁRIO · 30d</span>
            </div>
            <CostBarChart data={daily} />
          </div>

          <div className="card" style={{ padding: '22px 24px' }}>
            <div className="section-header" style={{ marginBottom: 16 }}>
              <span className="t-label">TOKENS POR MODELO</span>
            </div>
            <ModelPieChart breakdown={modelBreakdown} />
          </div>
        </div>
      )}

      {/* ── Pricing reference ───────────────────────────── */}
      <div className="card claude__pricing">
        <div className="t-label" style={{ marginBottom: 16 }}>ANTHROPIC PRICING — por 1M tokens</div>
        <div className="claude__pricing-grid">
          {MODELS.map(m => {
            const p = MODEL_PRICING[m.value]
            return (
              <div key={m.value} className="claude__pricing-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="status-dot" style={{ background: m.color, boxShadow: `0 0 6px ${m.color}` }} />
                  <span style={{ color: m.color, fontWeight: 600, fontSize: '0.875rem' }}>{m.label}</span>
                </div>
                <div style={{ display: 'flex', gap: 24 }}>
                  <span className="t-caption">Input: <span className="t-mono" style={{ color: 'var(--sky)' }}>${p.input}</span></span>
                  <span className="t-caption">Output: <span className="t-mono" style={{ color: 'var(--violet)' }}>${p.output}</span></span>
                </div>
              </div>
            )
          })}
        </div>
        <p className="t-caption" style={{ marginTop: 12, color: 'var(--text-4)', fontStyle: 'italic' }}>
          Claude Pro = $20/mês flat. Custo aqui é equivalente API — serve de referência de consumo real.
        </p>
      </div>

      {/* ── Session history ──────────────────────────────── */}
      <div className="claude__history">
        <div className="t-label" style={{ marginBottom: 14 }}>HISTÓRICO DE SESSÕES</div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        ) : sessions.length === 0 ? (
          <div className="card empty-state">
            <span className="empty-state__icon">◎</span>
            <span>Nenhuma sessão ainda. Instala a extensão ou usa <strong>+ Manual</strong>.</span>
          </div>
        ) : (
          <div className="claude__session-list">
            {sessions.map(s => {
              const m    = MODELS.find(x => x.value === s.model)
              const cost = estimateCost(s)
              const isAuto = s.inputTokens > 0 || s.outputTokens > 0
              return (
                <div key={s.id} className="card session-card">
                  <div className="session-card__top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="chip" style={{
                        color: m?.color ?? 'var(--text-2)',
                        background: `${m?.color ?? '#94a3b8'}18`,
                        borderColor: `${m?.color ?? '#94a3b8'}30`,
                      }}>
                        {m?.label ?? s.model}
                      </span>
                      {isAuto && (
                        <span className="chip chip--emerald" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>
                          auto
                        </span>
                      )}
                      {s.topic && (
                        <span className="t-caption" style={{ color: 'var(--text-2)' }}>{s.topic}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="t-caption">{fmtTs(s.ts)}</span>
                      <button className="btn btn-ghost btn-sm"
                        onClick={() => handleDelete(s.id)}
                        disabled={deleteId === s.id}
                        style={{ padding: '3px 8px', fontSize: '0.7rem' }}>
                        {deleteId === s.id ? '…' : '✕'}
                      </button>
                    </div>
                  </div>
                  <div className="session-card__stats">
                    <div className="session-stat-item">
                      <span className="t-label">MSGS</span>
                      <span className="num-md">{s.messages}</span>
                    </div>
                    <div className="session-stat-item">
                      <span className="t-label">INPUT</span>
                      <span className="num-md" style={{ color: 'var(--sky)' }}>{fmtTokens(s.inputTokens)}</span>
                    </div>
                    <div className="session-stat-item">
                      <span className="t-label">OUTPUT</span>
                      <span className="num-md" style={{ color: 'var(--violet)' }}>{fmtTokens(s.outputTokens)}</span>
                    </div>
                    <div className="session-stat-item">
                      <span className="t-label">CUSTO</span>
                      <span className="num-md" style={{ color: 'var(--emerald)' }}>${cost.toFixed(4)}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
