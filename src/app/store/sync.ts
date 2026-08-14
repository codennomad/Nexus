import { create } from 'zustand'
import { metaRepo } from '@/core/data/repositories'
import { deriveWorkspace, type Workspace } from '@/shared/lib/sync-crypto'
import {
  syncNow as engineSync,
  markDirty,
  backfillAll,
  onDirty,
  type SyncStore,
} from '@/core/data/sync-engine'
import { useFinance } from './finance'

export type SyncStatus = 'off' | 'idle' | 'syncing' | 'error' | 'offline'

interface SyncState {
  enabled: boolean
  status: SyncStatus
  lastSyncAt: number | null
  error: string | null
  ws: Workspace | null

  init: () => Promise<void>
  enable: (code: string) => Promise<void>
  disable: () => Promise<void>
  syncNow: () => Promise<void>
  scheduleSync: () => void
}

const CODE_KEY = 'sync:code'
const PENDING_KEY = 'sync:pending'
let debounce: ReturnType<typeof setTimeout> | null = null

/** Handler que o finance store dispara em cada mutação local. */
function registerDirtyListener(getState: () => SyncState) {
  onDirty((store: SyncStore, id: string, deleted: boolean, updatedAt: number) => {
    if (!getState().enabled) return
    void markDirty(store, id, deleted, updatedAt).then(() => getState().scheduleSync())
  })
}

export const useSync = create<SyncState>((set, get) => ({
  enabled: false,
  status: 'off',
  lastSyncAt: null,
  error: null,
  ws: null,

  init: async () => {
    registerDirtyListener(get)
    const code = await metaRepo.get<string>(CODE_KEY)
    if (!code) {
      set({ enabled: false, status: 'off' })
      return
    }
    const ws = await deriveWorkspace(code)
    set({ enabled: true, ws, status: 'idle' })
    void get().syncNow()
  },

  enable: async (code) => {
    const clean = code.trim()
    if (clean.length < 6) throw new Error('Código muito curto (mínimo 6 caracteres).')
    const ws = await deriveWorkspace(clean)
    await metaRepo.set(CODE_KEY, clean)
    // Marca tudo que já existe neste aparelho para subir na 1ª sincronização.
    await backfillAll()
    set({ enabled: true, ws, status: 'idle', error: null })
    await get().syncNow()
  },

  disable: async () => {
    await metaRepo.remove(CODE_KEY)
    await metaRepo.set(PENDING_KEY, {})
    set({ enabled: false, ws: null, status: 'off', lastSyncAt: null, error: null })
  },

  syncNow: async () => {
    const { ws } = get()
    if (!ws) return
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      set({ status: 'offline' })
      return
    }
    set({ status: 'syncing', error: null })
    try {
      const { changed } = await engineSync(ws)
      if (changed) await useFinance.getState().refresh()
      set({ status: 'idle', lastSyncAt: Date.now() })
    } catch (e) {
      set({ status: 'error', error: (e as Error).message })
    }
  },

  scheduleSync: () => {
    if (!get().enabled) return
    if (debounce) clearTimeout(debounce)
    debounce = setTimeout(() => void get().syncNow(), 1500)
  },
}))
