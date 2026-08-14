import { useEffect, useState } from 'react'
import { api, type Config } from '../lib/api'
import './Settings.css'

export default function Settings() {
  const [config, setConfig]       = useState<Config | null>(null)
  const [saving, setSaving]       = useState(false)
  const [saved, setSaved]         = useState(false)
  const [error, setError]         = useState<string | null>(null)

  // Form fields
  const [githubPat, setGithubPat]         = useState('')
  const [githubUser, setGithubUser]       = useState('')
  const [msgPerPeriod, setMsgPerPeriod]   = useState('45')
  const [periodHours, setPeriodHours]     = useState('5')
  const [copilotPlan, setCopilotPlan]     = useState('pro+')

  useEffect(() => {
    api.config.get().then(c => {
      setConfig(c)
      setGithubUser(c.githubUsername ?? '')
      setMsgPerPeriod(String(c.claudeMessagesPerPeriod))
      setPeriodHours(String(c.claudePeriodHours))
      setCopilotPlan(c.copilotPlan ?? 'pro+')
    })
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(null); setSaved(false)
    try {
      await api.config.update({
        githubPat: githubPat || undefined,
        githubUsername: githubUser || undefined,
        claudeMessagesPerPeriod: Number(msgPerPeriod),
        claudePeriodHours: Number(periodHours),
        copilotPlan,
      })
      const updated = await api.config.get()
      setConfig(updated)
      setGithubPat('')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="settings-page">

      <div>
        <h1 className="t-display">Settings</h1>
        <p className="t-subhead" style={{ marginTop: 4 }}>Configure integrations and preferences</p>
      </div>

      {error  && <div className="error-banner">⚠ {error}</div>}
      {saved  && <div className="success-banner">✓ Settings saved successfully.</div>}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ── GitHub PAT ──────────────────────────────── */}
        <div className="card settings-section">
          <div className="settings-section__header">
            <div>
              <div className="t-heading">GitHub Integration</div>
              <div className="t-subhead" style={{ marginTop: 4 }}>
                Used to fetch your profile, rate limits, and Copilot status
              </div>
            </div>
            {config?.hasGithubPat && (
              <span className="chip chip--emerald"><span className="status-dot status-dot--ok" /> Connected</span>
            )}
          </div>

          <div className="divider" />

          <div className="settings-fields">
            <div>
              <label className="input-label">Personal Access Token (PAT)</label>
              <input
                className="input" type="password"
                value={githubPat}
                onChange={e => setGithubPat(e.target.value)}
                placeholder={config?.hasGithubPat ? '••••••••••••••• (already set — enter to update)' : 'ghp_xxxxxxxxxxxxxxxxxxxx'}
                autoComplete="off"
              />
              <p className="settings-hint">
                Create at <strong>github.com → Settings → Developer settings → Personal access tokens → Fine-grained</strong>.
                Required scopes: <code>read:user</code>, <code>user:email</code>.
                Optional: <code>manage_billing:copilot</code> for Copilot data.
              </p>
            </div>
            <div>
              <label className="input-label">GitHub username</label>
              <input
                className="input" type="text"
                value={githubUser}
                onChange={e => setGithubUser(e.target.value)}
                placeholder="your-github-username"
              />
            </div>
          </div>
        </div>

        {/* ── Claude Pro limits ────────────────────────── */}
        <div className="card settings-section">
          <div className="settings-section__header">
            <div>
              <div className="t-heading">Claude Pro Limits</div>
              <div className="t-subhead" style={{ marginTop: 4 }}>
                Configure your plan&apos;s message window for the period gauge
              </div>
            </div>
            <span className="chip chip--sky">Claude Pro</span>
          </div>

          <div className="divider" />

          <div className="settings-fields">
            <div className="settings-row">
              <div>
                <label className="input-label">Messages per window</label>
                <input
                  className="input" type="number" min="1" max="500"
                  value={msgPerPeriod}
                  onChange={e => setMsgPerPeriod(e.target.value)}
                />
                <p className="settings-hint">
                  Claude Pro typically allows ~45 messages per 5-hour window on Sonnet during peak,
                  or more during off-peak. Adjust based on your experience.
                </p>
              </div>
              <div>
                <label className="input-label">Window duration (hours)</label>
                <input
                  className="input" type="number" min="1" max="24"
                  value={periodHours}
                  onChange={e => setPeriodHours(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── GitHub Copilot ───────────────────────────── */}
        <div className="card settings-section">
          <div className="settings-section__header">
            <div>
              <div className="t-heading">GitHub Copilot</div>
              <div className="t-subhead" style={{ marginTop: 4 }}>
                Your Copilot subscription — shown in the GitHub dashboard
              </div>
            </div>
            <span className="chip chip--violet">Manual</span>
          </div>
          <div className="divider" />
          <div className="settings-fields">
            <div>
              <label className="input-label">Copilot plan</label>
              <select
                className="input"
                value={copilotPlan}
                onChange={e => setCopilotPlan(e.target.value)}
              >
                <option value="none">None</option>
                <option value="individual">Copilot Individual</option>
                <option value="pro">Copilot Pro</option>
                <option value="pro+">Copilot Pro+</option>
                <option value="business">Copilot Business</option>
                <option value="enterprise">Copilot Enterprise</option>
              </select>
              <p className="settings-hint">
                The GitHub billing API doesn&apos;t expose individual plan info — set manually here.
              </p>
            </div>
          </div>
        </div>

        {/* ── About ────────────────────────────────────── */}
        <div className="card settings-section">
          <div className="t-heading">About NEXUS</div>
          <div className="divider" />
          <div className="settings-fields">
            <div className="settings-about-grid">
              <div>
                <div className="t-label">VERSION</div>
                <div className="t-mono" style={{ marginTop: 4 }}>1.0.0</div>
              </div>
              <div>
                <div className="t-label">STACK</div>
                <div className="t-caption" style={{ marginTop: 4, color: 'var(--text-2)' }}>
                  Node.js · Express · React · Recharts · Vite PWA
                </div>
              </div>
              <div>
                <div className="t-label">DATA</div>
                <div className="t-caption" style={{ marginTop: 4, color: 'var(--text-2)' }}>
                  Stored locally in <code>server/data/nexus.json</code>
                </div>
              </div>
              <div>
                <div className="t-label">PRICING SOURCE</div>
                <div className="t-caption" style={{ marginTop: 4, color: 'var(--text-2)' }}>
                  Anthropic public API pricing. Claude Pro = $20/month flat.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>

      </form>
    </div>
  )
}
