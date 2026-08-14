/** Cliente HTTP do Nexus-api. Same-origin em produção (`/api`), proxy no dev. */

export interface RemoteRecord {
  store: string
  id: string
  updatedAt: number
  deleted: boolean
  iv: string
  ct: string
}

const BASE = (import.meta.env.VITE_SYNC_URL as string | undefined) || '/api'

export async function pushRecords(
  workspaceId: string,
  records: RemoteRecord[]
): Promise<{ applied: number; serverTime: number }> {
  const res = await fetch(`${BASE}/sync/push`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ workspaceId, records }),
  })
  if (!res.ok) throw new Error(`push falhou: ${res.status}`)
  return res.json()
}

export async function pullRecords(
  workspaceId: string,
  since: number
): Promise<{ records: RemoteRecord[]; serverTime: number }> {
  const res = await fetch(`${BASE}/sync/pull?workspaceId=${encodeURIComponent(workspaceId)}&since=${since}`)
  if (!res.ok) throw new Error(`pull falhou: ${res.status}`)
  return res.json()
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/health`)
    return res.ok
  } catch {
    return false
  }
}
