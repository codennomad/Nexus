import express from 'express'
import cors from 'cors'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createHash, randomUUID } from 'crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR  = join(__dirname, 'data')
const DB_PATH   = join(DATA_DIR, 'nexus.json')
const DIST_DIR  = join(__dirname, 'web', 'dist')

// ── Storage ───────────────────────────────────────────────────────────────────
function defaultDB() {
  return {
    config: {
      githubPat: null,
      githubUsername: null,
      claudePlan: 'pro',
      claudeMessagesPerPeriod: 45,
      claudePeriodHours: 5,
      copilotPlan: 'pro+',
    },
    sessions: [],
    snapshots: [],   // rate-limit snapshots from GitHub
    lastGithubSync: null,
  }
}

function readDB() {
  if (!existsSync(DB_PATH)) return defaultDB()
  try { return JSON.parse(readFileSync(DB_PATH, 'utf8')) }
  catch { return defaultDB() }
}

function writeDB(data) {
  mkdirSync(DATA_DIR, { recursive: true })
  writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

// ── GitHub helpers ─────────────────────────────────────────────────────────
async function gh(pat, path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      'Authorization': `Bearer ${pat}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'NEXUS-Dashboard/1.0',
    },
  })
  const data = await res.json().catch(() => null)
  return { ok: res.ok, status: res.status, data }
}

// ── Express ───────────────────────────────────────────────────────────────────
const app = express()
app.use(cors())
app.use(express.json())

// Serve built frontend in production
if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
}

// ── Config ────────────────────────────────────────────────────────────────────
app.get('/api/config', (req, res) => {
  const db = readDB()
  res.json({
    hasGithubPat: !!db.config.githubPat,
    githubUsername: db.config.githubUsername,
    claudePlan: db.config.claudePlan,
    claudeMessagesPerPeriod: db.config.claudeMessagesPerPeriod,
    claudePeriodHours: db.config.claudePeriodHours,
    copilotPlan: db.config.copilotPlan ?? 'pro+',
  })
})

app.patch('/api/config', (req, res) => {
  const db = readDB()
  const { githubPat, githubUsername, claudePlan, claudeMessagesPerPeriod, claudePeriodHours, copilotPlan } = req.body
  if (githubPat !== undefined) db.config.githubPat = githubPat || null
  if (githubUsername !== undefined) db.config.githubUsername = githubUsername || null
  if (claudePlan !== undefined) db.config.claudePlan = claudePlan
  if (claudeMessagesPerPeriod !== undefined) db.config.claudeMessagesPerPeriod = claudeMessagesPerPeriod
  if (claudePeriodHours !== undefined) db.config.claudePeriodHours = claudePeriodHours
  if (copilotPlan !== undefined) db.config.copilotPlan = copilotPlan
  writeDB(db)
  res.json({ ok: true })
})

// ── GitHub ────────────────────────────────────────────────────────────────────
app.get('/api/github/sync', async (req, res) => {
  const db = readDB()
  if (!db.config.githubPat) return res.status(400).json({ error: 'No GitHub PAT configured' })

  const pat      = db.config.githubPat
  const username = db.config.githubUsername

  const [user, rateLimit, copilot, actions, packages, storage] = await Promise.all([
    gh(pat, '/user'),
    gh(pat, '/rate_limit'),
    gh(pat, '/user/copilot_billing').catch(() => ({ ok: false, data: null })),
    username
      ? gh(pat, `/users/${username}/settings/billing/actions`).catch(() => ({ ok: false, data: null }))
      : Promise.resolve({ ok: false, data: null }),
    username
      ? gh(pat, `/users/${username}/settings/billing/packages`).catch(() => ({ ok: false, data: null }))
      : Promise.resolve({ ok: false, data: null }),
    username
      ? gh(pat, `/users/${username}/settings/billing/shared-storage`).catch(() => ({ ok: false, data: null }))
      : Promise.resolve({ ok: false, data: null }),
  ])

  if (!user.ok) return res.status(401).json({ error: 'Invalid GitHub PAT', detail: user.data })

  const login = user.data.login
  // Retry billing with login if username not in config
  const billingLogin = username || login
  const [actions2, packages2, storage2] = username ? [actions, packages, storage] : await Promise.all([
    gh(pat, `/users/${billingLogin}/settings/billing/actions`).catch(() => ({ ok: false, data: null })),
    gh(pat, `/users/${billingLogin}/settings/billing/packages`).catch(() => ({ ok: false, data: null })),
    gh(pat, `/users/${billingLogin}/settings/billing/shared-storage`).catch(() => ({ ok: false, data: null })),
  ])

  const snapshot = {
    id: randomUUID(),
    ts: new Date().toISOString(),
    user: {
      login: user.data.login,
      name: user.data.name,
      avatar_url: user.data.avatar_url,
      public_repos: user.data.public_repos,
      followers: user.data.followers,
      following: user.data.following,
      created_at: user.data.created_at,
      plan: user.data.plan?.name ?? null,
      disk_usage: user.data.disk_usage ?? null,
    },
    rateLimit: rateLimit.ok ? rateLimit.data?.resources ?? null : null,
    copilot: copilot.ok ? copilot.data : null,
    billing: {
      actions:  (username ? actions  : actions2).ok  ? (username ? actions  : actions2).data  : null,
      packages: (username ? packages : packages2).ok ? (username ? packages : packages2).data : null,
      storage:  (username ? storage  : storage2).ok  ? (username ? storage  : storage2).data  : null,
    },
  }

  db.snapshots.push(snapshot)
  if (db.snapshots.length > 500) db.snapshots = db.snapshots.slice(-500)
  db.lastGithubSync = snapshot.ts
  writeDB(db)

  res.json(snapshot)
})

app.get('/api/github/latest', (req, res) => {
  const db = readDB()
  const latest = db.snapshots.at(-1) ?? null
  res.json({ data: latest, lastSync: db.lastGithubSync })
})

// ── Claude sessions ───────────────────────────────────────────────────────────
app.get('/api/sessions', (req, res) => {
  const db = readDB()
  const { days = 30 } = req.query
  const cutoff = new Date(Date.now() - Number(days) * 86400000).toISOString()
  res.json(db.sessions.filter(s => s.ts >= cutoff).reverse())
})

app.post('/api/sessions', (req, res) => {
  const db = readDB()
  const { model, messages, inputTokens, outputTokens, topic, periodStart } = req.body

  const session = {
    id: randomUUID(),
    ts: new Date().toISOString(),
    model: model ?? 'claude-sonnet',
    messages: Number(messages) || 1,
    inputTokens: Number(inputTokens) || estimateInputTokens(Number(messages)),
    outputTokens: Number(outputTokens) || estimateOutputTokens(Number(messages)),
    topic: topic ?? null,
    periodStart: periodStart ?? null,
  }
  db.sessions.push(session)
  writeDB(db)
  res.status(201).json(session)
})

app.delete('/api/sessions/:id', (req, res) => {
  const db = readDB()
  db.sessions = db.sessions.filter(s => s.id !== req.params.id)
  writeDB(db)
  res.json({ ok: true })
})

// ── Stats ─────────────────────────────────────────────────────────────────────
app.get('/api/stats/overview', (req, res) => {
  const db = readDB()
  const { days = 30 } = req.query
  const cutoff = new Date(Date.now() - Number(days) * 86400000).toISOString()
  const recent = db.sessions.filter(s => s.ts >= cutoff)

  const totalMessages  = recent.reduce((s, x) => s + x.messages, 0)
  const totalInput     = recent.reduce((s, x) => s + x.inputTokens, 0)
  const totalOutput    = recent.reduce((s, x) => s + x.outputTokens, 0)
  const totalSessions  = recent.length
  const modelBreakdown = {}
  for (const s of recent) {
    modelBreakdown[s.model] = (modelBreakdown[s.model] ?? 0) + s.messages
  }

  // Estimated cost (Claude Pro = $20/month flat, but show token-equivalent cost)
  const estimatedCost = estimateCost(totalInput, totalOutput, modelBreakdown)

  // Current period (5-hour window) usage
  const periodMs   = db.config.claudePeriodHours * 3600000
  const periodCutoff = new Date(Date.now() - periodMs).toISOString()
  const periodSessions = db.sessions.filter(s => s.ts >= periodCutoff)
  const periodMessages = periodSessions.reduce((s, x) => s + x.messages, 0)

  res.json({
    totalMessages, totalInput, totalOutput, totalSessions,
    modelBreakdown, estimatedCost,
    period: {
      used: periodMessages,
      limit: db.config.claudeMessagesPerPeriod,
      pct: Math.min(100, (periodMessages / db.config.claudeMessagesPerPeriod) * 100),
    },
  })
})

app.get('/api/stats/daily', (req, res) => {
  const db = readDB()
  const { days = 30 } = req.query
  const n = Number(days)

  const byDay = {}
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toISOString().slice(0, 10)
    byDay[key] = { date: key, messages: 0, input: 0, output: 0, sessions: 0, cost: 0 }
  }

  for (const s of db.sessions) {
    const key = s.ts.slice(0, 10)
    if (byDay[key]) {
      byDay[key].messages  += s.messages
      byDay[key].input     += s.inputTokens
      byDay[key].output    += s.outputTokens
      byDay[key].sessions  += 1
      byDay[key].cost      += estimateCost(s.inputTokens, s.outputTokens, { [s.model]: s.messages })
    }
  }

  res.json(Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date)))
})

// ── Utilities ─────────────────────────────────────────────────────────────────
const MODEL_PRICING = {
  'claude-opus':    { input: 15,   output: 75   },
  'claude-sonnet':  { input: 3,    output: 15   },
  'claude-haiku':   { input: 0.8,  output: 4    },
  default:          { input: 3,    output: 15   },
}

function estimateCost(inputTokens, outputTokens, modelBreakdown) {
  let cost = 0
  const totalMsg = Object.values(modelBreakdown).reduce((a, b) => a + b, 0) || 1
  for (const [model, msgs] of Object.entries(modelBreakdown)) {
    const pct   = msgs / totalMsg
    const price = MODEL_PRICING[model] ?? MODEL_PRICING.default
    cost += (inputTokens * pct * price.input + outputTokens * pct * price.output) / 1_000_000
  }
  return Math.round(cost * 10000) / 10000
}

function estimateInputTokens(messages) {
  return messages * 800   // avg context per message
}

function estimateOutputTokens(messages) {
  return messages * 600   // avg response per message
}

// ── Health + SPA fallback ─────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok' }))

app.get('*', (req, res) => {
  const indexPath = join(DIST_DIR, 'index.html')
  if (!req.path.startsWith('/api') && existsSync(indexPath)) {
    res.sendFile(indexPath)
  } else {
    res.status(404).json({ error: 'Not found' })
  }
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`NEXUS server running on :${PORT}`))
