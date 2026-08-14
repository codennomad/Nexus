/**
 * Motor de sincronização: mantém uma fila `pending` de mudanças locais (por id,
 * independente de relógio), envia cifrado (push) e busca o remoto (pull) fazendo
 * merge por "mais recente vence" (LWW) via `updatedAt`. Tombstones para exclusões.
 */
import { metaRepo } from './repositories'
import {
  walletRepo,
  transactionRepo,
  cardRepo,
  billRepo,
  goalRepo,
  subscriptionRepo,
  installmentRepo,
  investmentRepo,
} from './repositories'
import { encryptJSON, decryptJSON, type Workspace } from '@/shared/lib/sync-crypto'
import { pushRecords, pullRecords, type RemoteRecord } from './sync-api'

export const SYNC_STORES = [
  'wallets',
  'transactions',
  'cards',
  'bills',
  'goals',
  'subscriptions',
  'installments',
  'investments',
] as const
export type SyncStore = (typeof SYNC_STORES)[number]

interface MiniRepo {
  all(): Promise<unknown[]>
  get(id: string): Promise<unknown>
  put(v: unknown): Promise<unknown>
  remove(id: string): Promise<void>
}

const REPOS: Record<SyncStore, MiniRepo> = {
  wallets: walletRepo as unknown as MiniRepo,
  transactions: transactionRepo as unknown as MiniRepo,
  cards: cardRepo as unknown as MiniRepo,
  bills: billRepo as unknown as MiniRepo,
  goals: goalRepo as unknown as MiniRepo,
  subscriptions: subscriptionRepo as unknown as MiniRepo,
  installments: installmentRepo as unknown as MiniRepo,
  investments: investmentRepo as unknown as MiniRepo,
}

const PENDING_KEY = 'sync:pending'
type Pending = Record<string, { store: SyncStore; id: string; deleted: boolean; updatedAt: number }>

/** Extrai o `updatedAt` (ms) de um registro; cai pro createdAt se ausente. */
export function recordUpdatedAt(rec: unknown): number {
  const r = rec as { updatedAt?: number; createdAt?: string }
  if (typeof r?.updatedAt === 'number') return r.updatedAt
  if (typeof r?.createdAt === 'string') {
    const t = Date.parse(r.createdAt)
    if (Number.isFinite(t)) return t
  }
  return 0
}

async function getPending(): Promise<Pending> {
  return (await metaRepo.get<Pending>(PENDING_KEY)) ?? {}
}

/** Registra uma mudança local para ser enviada no próximo push. */
export async function markDirty(store: SyncStore, id: string, deleted: boolean, updatedAt: number): Promise<void> {
  const p = await getPending()
  p[`${store}:${id}`] = { store, id, deleted, updatedAt }
  await metaRepo.set(PENDING_KEY, p)
}

/** Envia as mudanças pendentes (cifradas). Limpa só o que foi enviado. */
export async function pushPending(ws: Workspace): Promise<number> {
  const p = await getPending()
  const keys = Object.keys(p)
  if (!keys.length) return 0

  const records: RemoteRecord[] = []
  for (const k of keys) {
    const e = p[k]
    if (e.deleted) {
      const { iv, ct } = await encryptJSON(ws.key, { id: e.id, deleted: true })
      records.push({ store: e.store, id: e.id, updatedAt: e.updatedAt, deleted: true, iv, ct })
    } else {
      const rec = await REPOS[e.store].get(e.id)
      if (!rec) continue
      const { iv, ct } = await encryptJSON(ws.key, rec)
      records.push({ store: e.store, id: e.id, updatedAt: recordUpdatedAt(rec), deleted: false, iv, ct })
    }
  }
  if (records.length) await pushRecords(ws.workspaceId, records)

  // Limpa apenas as chaves processadas (mutações novas durante o push ficam).
  const after = await getPending()
  for (const k of keys) delete after[k]
  await metaRepo.set(PENDING_KEY, after)
  return records.length
}

/** Busca o remoto e faz merge (LWW). Retorna true se algo mudou localmente. */
export async function pullAndMerge(ws: Workspace): Promise<boolean> {
  const { records } = await pullRecords(ws.workspaceId, 0)
  let changed = false
  for (const r of records) {
    if (!(SYNC_STORES as readonly string[]).includes(r.store)) continue
    const repo = REPOS[r.store as SyncStore]
    const local = await repo.get(r.id)
    const localAt = local ? recordUpdatedAt(local) : -1

    if (r.deleted) {
      if (local && r.updatedAt > localAt) {
        await repo.remove(r.id)
        changed = true
      }
      continue
    }
    if (!local || r.updatedAt > localAt) {
      try {
        const obj = await decryptJSON<Record<string, unknown>>(ws.key, r.iv, r.ct)
        obj.updatedAt = r.updatedAt
        await repo.put(obj)
        changed = true
      } catch {
        // chave incorreta ou registro corrompido — ignora
      }
    }
  }
  return changed
}

/** Push das mudanças locais + pull do remoto. */
export async function syncNow(ws: Workspace): Promise<{ pushed: number; changed: boolean }> {
  const pushed = await pushPending(ws)
  const changed = await pullAndMerge(ws)
  return { pushed, changed }
}

/** Marca TODOS os registros locais como pendentes (1ª sync de um device). */
export async function backfillAll(): Promise<void> {
  for (const store of SYNC_STORES) {
    const rows = (await REPOS[store].all()) as { id: string }[]
    for (const rec of rows) {
      await markDirty(store, rec.id, false, recordUpdatedAt(rec) || Date.now())
    }
  }
}

// ── Emitter: o finance store avisa mudanças sem importar o sync store ──
type DirtyListener = (store: SyncStore, id: string, deleted: boolean, updatedAt: number) => void
let listener: DirtyListener | null = null
export function onDirty(cb: DirtyListener | null): void {
  listener = cb
}
export function emitDirty(store: SyncStore, id: string, deleted: boolean, updatedAt: number): void {
  listener?.(store, id, deleted, updatedAt)
}
