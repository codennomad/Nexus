import { getDB, type NexusStore } from '../db'
import type { NexusDB } from '../db'

/**
 * Generic IndexedDB CRUD repository. The interface is intentionally storage-
 * agnostic so a future sync/remote implementation can be swapped in without
 * touching feature/store code.
 */
export interface Repository<T> {
  all(): Promise<T[]>
  get(id: string): Promise<T | undefined>
  put(value: T): Promise<T>
  putMany(values: T[]): Promise<void>
  remove(id: string): Promise<void>
  count(): Promise<number>
}

type WithId = { id: string }

export function createRepository<K extends NexusStore>(
  store: K
): Repository<NexusDB[K]['value']> {
  type T = NexusDB[K]['value']
  return {
    async all() {
      const db = await getDB()
      return db.getAll(store) as Promise<T[]>
    },
    async get(id) {
      const db = await getDB()
      return db.get(store, id) as Promise<T | undefined>
    },
    async put(value) {
      const db = await getDB()
      await db.put(store, value as NexusDB[K]['value'])
      return value
    },
    async putMany(values) {
      const db = await getDB()
      const tx = db.transaction(store, 'readwrite')
      await Promise.all(values.map((v) => tx.store.put(v as NexusDB[K]['value'])))
      await tx.done
    },
    async remove(id) {
      const db = await getDB()
      await db.delete(store, id)
    },
    async count() {
      const db = await getDB()
      return db.count(store)
    },
  }
}

export type { WithId }
