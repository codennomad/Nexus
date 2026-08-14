import { getDB } from '../db'

/** Key/value meta store — settings, security material, onboarding flags. */
export const metaRepo = {
  async get<T>(key: string): Promise<T | undefined> {
    const db = await getDB()
    const rec = await db.get('meta', key)
    return rec?.value as T | undefined
  },
  async set<T>(key: string, value: T): Promise<void> {
    const db = await getDB()
    await db.put('meta', { key, value })
  },
  async remove(key: string): Promise<void> {
    const db = await getDB()
    await db.delete('meta', key)
  },
}
