import { useEffect, useState } from 'react'
import { api, type GithubSnapshot, type Config } from '../lib/api'
import GaugeRing from '../components/GaugeRing'
import './GitHub.css'

function fmtDate(d: string) {
  return new Date(d).toLocaleString('en', { month: 'short', day: 'numeric', year: 'numeric' })
}
function fmtReset(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })
}
function pct(used: number, total: number) {
  return total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
}
function kbToMb(kb: number) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
}

const COPILOT_LABELS: Record<string, string> = {
  none: 'None', individual: 'Copilot Individual',
  pro: 'Copilot Pro', 'pro+': 'Copilot Pro+',
  business: 'Copilot Business', enterprise: 'Copilot Enterprise',
}
const COPILOT_FEATURES: Record<string, string[]> = {
  none: [],
  individual: ['Code completions', 'Chat in IDE', 'CLI assistance'],
  pro:        ['Code completions', 'Chat in IDE & web', 'Multi-model', 'Agent mode'],
  'pro+':     ['Code completions', 'Chat in IDE & web', 'Multi-model', 'Claude Sonnet & Opus', 'Advanced reasoning', 'Agent mode', 'Premium requests'],
  business:   ['Everything in Pro+', 'Policy management', 'Audit logs', 'SSO'],
  enterprise: ['Everything in Business', 'Custom models', 'Dedicated support'],
}

function BillingGauge({
  label, color, used, total, unit, sublabel, warning
}: {
  label: string; color: string; used: number; total: number
  unit: string; sublabel?: string; warning?: boolean
}) {
  const p = pct(used, total)
  const gaugeColor = p >= 90 ? 'var(--red, #f87171)' : p >= 70 ? 'var(--amber)' : color
  return (
    <div className="billing-gauge">
      <GaugeRing value={p} size={90} stroke={8} color={gaugeColor}
        label={`${p}%`} sublabel="used" />
      <div className="billing-gauge__info">
        <div className="t-label" style={{ color, marginBottom: 6 }}>{label}</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div className="num-md">{used.toLocaleString()}</div>
            <div className="t-caption">{unit} used</div>
          </div>
          <div>
            <div className="num-md">{total.toLocaleString()}</div>
            <div className="t-caption">{unit} included</div>
          </div>
        </div>
        {sublabel && <div className="t-caption" style={{ marginTop: 6, color: 'var(--text-4)' }}>{sublabel}</div>}
        {warning && used > total && (
          <div className="t-caption" style={{ marginTop: 6, color: 'var(--amber)', fontWeight: 600 }}>
            ⚠ {(used - total).toLocaleString()} {unit} over — billed extra
          </div>
        )}
        <div className="progress-bar" style={{ marginTop: 8 }}>
          <div className="progress-bar__fill"
            style={{ width: `${p}%`, background: gaugeColor, transition: 'width 0.6s ease' }} />
        </div>
      </div>
    </div>
  )
}

export default function GitHub() {
  const [data, setData]         = useState<GithubSnapshot | null>(null)
  const [config, setConfig]     = useState<Config | null>(null)
  const [lastSync, setLastSync] = useState<string | null>(null)
  const [loading, setLoading]   = useState(true)
  const [syncing, setSyncing]   = useState(false)
  const [error, setError]       = useState<string | null>(null)

  async function load() {
    const [res, cfg] = await Promise.all([api.github.latest(), api.config.get()])
    setData(res.data); setLastSync(res.lastSync); setConfig(cfg)
  }
  async function sync() {
    setSyncing(true); setError(null)
    try {
      const snap = await api.github.sync()
      setData(snap); setLastSync(snap.ts)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sync failed. Check your PAT in Settings.')
    } finally { setSyncing(false) }
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const rl      = data?.rateLimit
  const u       = data?.user
  const billing = data?.billing
  const plan    = config?.copilotPlan ?? 'pro+'
  const features = COPILOT_FEATURES[plan] ?? []

  // Actions minutes
  const actUsed  = billing?.actions?.total_minutes_used ?? 0
  const actTotal = billing?.actions?.included_minutes ?? 3000
  const actPaid  = billing?.actions?.total_paid_minutes_used ?? 0

  // Storage
  const stgEst    = billing?.storage?.estimated_storage_for_month ?? 0
  const stgDays   = billing?.storage?.days_left_in_billing_cycle ?? 0

  // Packages
  const pkgUsed  = billing?.packages?.total_gigabytes_bandwidth_used ?? 0
  const pkgTotal = billing?.packages?.included_gigabytes_bandwidth ?? 1
  const pkgPaid  = billing?.packages?.total_paid_gigabytes_bandwidth_used ?? 0

  const hasBilling = billing?.actions != null || billing?.packages != null || billing?.storage != null

  return (
    <div className="github-page">

      <div className="github__header">
        <div>
          <h1 className="t-display">GitHub Pro+</h1>
          <p className="t-subhead" style={{ marginTop: 4 }}>Billing, limits e métricas reais</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {lastSync && <span className="t-caption">Sync: {fmtDate(lastSync)}</span>}
          <button className="btn btn-primary" onClick={sync} disabled={syncing}>
            {syncing ? '⟳ Syncing…' : '⟳ Sync now'}
          </button>
        </div>
      </div>

      {error && <div className="error-banner">⚠ {error}</div>}

      {!hasBilling && data && (
        <div className="info-banner">
          ℹ Billing data indisponível — adiciona o teu username em <a href="/settings">Settings</a> e garante que o PAT tem scope <code>read:user</code>.
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>
      ) : !data ? (
        <div className="card empty-state">
          <span className="empty-state__icon">⬡</span>
          <span>Sem dados. Adiciona o PAT em <strong>Settings</strong> e clica <strong>Sync now</strong>.</span>
        </div>
      ) : (
        <>
          {/* ── Row 1: profile + copilot ────────────────── */}
          <div className="github__bento">
            <div className="card github__profile card--violet">
              <div className="card-glow card-glow--violet" />
              <div className="github__profile-inner">
                {u?.avatar_url && <img src={u.avatar_url} alt="avatar" className="github__avatar" />}
                <div className="github__profile-info">
                  <div className="t-heading">{u?.name ?? u?.login}</div>
                  <div className="t-caption" style={{ color: 'var(--text-3)', marginTop: 2 }}>@{u?.login}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                    {u?.plan && <span className="chip chip--violet">{u.plan.toUpperCase()}</span>}
                    <span className="chip chip--sky"><span className="status-dot status-dot--ok" /> ACTIVE</span>
                  </div>
                </div>
              </div>
              <div className="github__profile-stats">
                {[
                  { v: u?.public_repos ?? 0, l: 'REPOS' },
                  { v: u?.followers ?? 0,    l: 'FOLLOWERS' },
                  { v: u?.following ?? 0,    l: 'FOLLOWING' },
                  ...(u?.disk_usage != null ? [{ v: kbToMb(u.disk_usage), l: 'DISK' }] : []),
                ].map(s => (
                  <div key={s.l} className="github__pstat">
                    <div className="num-md">{s.v}</div>
                    <div className="t-label">{s.l}</div>
                  </div>
                ))}
              </div>
              {u?.created_at && (
                <div className="t-caption" style={{ marginTop: 14, color: 'var(--text-4)' }}>
                  Member since {fmtDate(u.created_at)}
                </div>
              )}
            </div>

            <div className="card github__copilot card--sky">
              <div className="card-glow card-glow--sky" />
              <div className="github__copilot-header">
                <div>
                  <div className="t-label" style={{ color: 'var(--sky)', marginBottom: 6 }}>GITHUB COPILOT</div>
                  <div className="t-heading" style={{ fontSize: '1.25rem' }}>
                    {COPILOT_LABELS[plan] ?? plan}
                  </div>
                </div>
                {plan !== 'none' ? (
                  <div className="copilot-status-badge">
                    <span className="status-dot status-dot--ok" />
                    <span className="t-caption" style={{ color: 'var(--emerald)', fontWeight: 600 }}>ACTIVE</span>
                  </div>
                ) : (
                  <div className="copilot-status-badge">
                    <span className="status-dot status-dot--idle" />
                    <span className="t-caption" style={{ color: 'var(--text-3)' }}>NONE</span>
                  </div>
                )}
              </div>
              {features.length > 0 && (
                <ul className="copilot-features">
                  {features.map(f => (
                    <li key={f} className="copilot-feature">
                      <span className="copilot-feature__dot" />
                      <span className="t-caption">{f}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="copilot-footer">
                <span className="t-caption" style={{ color: 'var(--text-4)' }}>
                  Plano configurado em <a href="/settings" style={{ color: 'var(--sky)' }}>Settings</a>
                </span>
              </div>
            </div>
          </div>

          {/* ── Billing ──────────────────────────────────── */}
          {hasBilling && (
            <div className="card github__billing">
              <div className="section-header" style={{ marginBottom: 24 }}>
                <span className="t-label">BILLING DO MÊS ATUAL</span>
                {stgDays > 0 && (
                  <span className="chip chip--emerald">{stgDays} dias restantes no ciclo</span>
                )}
              </div>
              <div className="billing-grid">

                {billing?.actions && (
                  <BillingGauge
                    label="ACTIONS MINUTES"
                    color="var(--violet)"
                    used={actUsed}
                    total={actTotal}
                    unit="min"
                    sublabel={actPaid > 0 ? `+${actPaid} min pagos extra` : 'Dentro do plano'}
                    warning={true}
                  />
                )}

                {billing?.packages && (
                  <BillingGauge
                    label="PACKAGES BANDWIDTH"
                    color="var(--sky)"
                    used={Math.round(pkgUsed * 10) / 10}
                    total={pkgTotal}
                    unit="GB"
                    sublabel={pkgPaid > 0 ? `+${pkgPaid} GB pagos extra` : 'Dentro do plano'}
                    warning={true}
                  />
                )}

                {billing?.storage && (
                  <div className="billing-gauge">
                    <div className="billing-gauge__info" style={{ flex: 1 }}>
                      <div className="t-label" style={{ color: 'var(--emerald)', marginBottom: 10 }}>STORAGE</div>
                      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                        <div>
                          <div className="num-md">{stgEst.toFixed(2)}</div>
                          <div className="t-caption">GB estimado/mês</div>
                        </div>
                        <div>
                          <div className="num-md">{billing.storage.estimated_paid_storage_for_month.toFixed(2)}</div>
                          <div className="t-caption">GB pago/mês</div>
                        </div>
                      </div>
                      {billing.storage.estimated_paid_storage_for_month > 0 && (
                        <div className="t-caption" style={{ marginTop: 8, color: 'var(--amber)', fontWeight: 600 }}>
                          ⚠ Storage acima do free tier — sendo cobrado
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* ── API Rate limits (real-time) ──────────────── */}
          {rl && (
            <div className="card github__ratelimits">
              <div className="section-header" style={{ marginBottom: 20 }}>
                <span className="t-label">API RATE LIMITS — TEMPO REAL</span>
                <span className="chip">Reseta a cada hora</span>
              </div>
              <div className="github__rl-grid">
                {([
                  { key: 'core',    label: 'CORE API',    color: 'var(--sky)' },
                  { key: 'graphql', label: 'GRAPHQL API', color: 'var(--violet)' },
                  { key: 'search',  label: 'SEARCH API',  color: 'var(--emerald)' },
                ] as const).map(({ key, label, color }) => {
                  const r = rl[key]
                  const p = pct(r.used, r.limit)
                  return (
                    <div key={key} className="github__rl-card">
                      <GaugeRing value={p} size={80} stroke={7} color={color}
                        label={`${p}%`} sublabel="used" />
                      <div className="github__rl-info">
                        <div className="t-label" style={{ color, marginBottom: 6 }}>{label}</div>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <div>
                            <div className="num-sm">{r.remaining.toLocaleString()}</div>
                            <div className="t-caption">restantes</div>
                          </div>
                          <div>
                            <div className="num-sm">{r.limit.toLocaleString()}</div>
                            <div className="t-caption">limite/hr</div>
                          </div>
                        </div>
                        <div className="t-caption" style={{ marginTop: 6, color: 'var(--text-4)' }}>
                          Reseta às {fmtReset(r.reset)}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
