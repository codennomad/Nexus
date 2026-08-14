import { create } from 'zustand'
import { metaRepo } from '@/core/data/repositories'
import { getDB } from '@/core/data/db'
import { pinHash, randomSalt } from '@/shared/lib/crypto'

interface PinRecord {
  salt: string
  hash: string
}

interface LockState {
  /** null = still checking, true/false once known. */
  hasPin: boolean | null
  locked: boolean
  checkSetup: () => Promise<void>
  setupPin: (pin: string) => Promise<void>
  unlock: (pin: string) => Promise<boolean>
  lock: () => void
  disablePin: () => Promise<void>
}

const PIN_KEY = 'pin'

export const useLock = create<LockState>((set) => ({
  hasPin: null,
  locked: true,

  checkSetup: async () => {
    await getDB()
    const rec = await metaRepo.get<PinRecord>(PIN_KEY)
    set({ hasPin: !!rec, locked: !!rec })
  },

  setupPin: async (pin) => {
    const salt = randomSalt()
    const hash = await pinHash(pin, salt)
    await metaRepo.set<PinRecord>(PIN_KEY, { salt, hash })
    set({ hasPin: true, locked: false })
  },

  unlock: async (pin) => {
    const rec = await metaRepo.get<PinRecord>(PIN_KEY)
    if (!rec) return false
    const hash = await pinHash(pin, rec.salt)
    const ok = hash === rec.hash
    if (ok) set({ locked: false })
    return ok
  },

  lock: () => set({ locked: true }),

  disablePin: async () => {
    await metaRepo.remove(PIN_KEY)
    set({ hasPin: false, locked: false })
  },
}))
