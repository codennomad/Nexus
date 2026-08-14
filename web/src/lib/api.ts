const BASE = '/api'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  }
  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? err.detail ?? 'Request failed')
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Config {
  hasGithubPat: boolean
  githubUsername: string | null
  claudePlan: string
  claudeMessagesPerPeriod: number
  claudePeriodHours: number
  copilotPlan: string
}

export interface Session {
  id: string
  ts: string
  model: 'claude-opus' | 'claude-sonnet' | 'claude-haiku'
  messages: number
  inputTokens: number
  outputTokens: number
  topic: string | null
  periodStart: string | null
}

export interface Overview {
  totalMessages: number
  totalInput: number
  totalOutput: number
  totalSessions: number
  modelBreakdown: Record<string, number>
  estimatedCost: number
  period: { used: number; limit: number; pct: number }
}

export interface DailyEntry {
  date: string
  messages: number
  input: number
  output: number
  sessions: number
  cost: number
}

export interface GithubBillingActions {
  total_minutes_used: number
  total_paid_minutes_used: number
  included_minutes: number
  minutes_used_breakdown: Record<string, number>
}
export interface GithubBillingPackages {
  total_gigabytes_bandwidth_used: number
  total_paid_gigabytes_bandwidth_used: number
  included_gigabytes_bandwidth: number
}
export interface GithubBillingStorage {
  days_left_in_billing_cycle: number
  estimated_paid_storage_for_month: number
  estimated_storage_for_month: number
}

export interface GithubSnapshot {
  id: string
  ts: string
  user: {
    login: string
    name: string | null
    avatar_url: string
    public_repos: number
    followers: number
    following: number
    created_at: string
    plan: string | null
    disk_usage: number | null
  }
  rateLimit: {
    core: { limit: number; used: number; remaining: number; reset: number }
    graphql: { limit: number; used: number; remaining: number; reset: number }
    search: { limit: number; used: number; remaining: number; reset: number }
  } | null
  copilot: unknown
  billing: {
    actions:  GithubBillingActions  | null
    packages: GithubBillingPackages | null
    storage:  GithubBillingStorage  | null
  } | null
}

// ── API client ────────────────────────────────────────────────────────────────

export const api = {
  config: {
    get: () => request<Config>('/config'),
    update: (body: Partial<{
      githubPat: string
      githubUsername: string
      claudePlan: string
      claudeMessagesPerPeriod: number
      claudePeriodHours: number
      copilotPlan: string
    }>) => request<{ ok: boolean }>('/config', { method: 'PATCH', body: JSON.stringify(body) }),
  },
  github: {
    sync: () => request<GithubSnapshot>('/github/sync'),
    latest: () => request<{ data: GithubSnapshot | null; lastSync: string | null }>('/github/latest'),
  },
  sessions: {
    list: (days = 30) => request<Session[]>(`/sessions?days=${days}`),
    create: (body: Partial<Session>) =>
      request<Session>('/sessions', { method: 'POST', body: JSON.stringify(body) }),
    delete: (id: string) => request<{ ok: boolean }>(`/sessions/${id}`, { method: 'DELETE' }),
  },
  stats: {
    overview: (days = 30) => request<Overview>(`/stats/overview?days=${days}`),
    daily: (days = 30) => request<DailyEntry[]>(`/stats/daily?days=${days}`),
  },
}
