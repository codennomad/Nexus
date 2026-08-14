import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type {
  Transaction,
  WalletAccount,
  CreditCard,
  Bill,
  Goal,
  Subscription,
  Installment,
  Investment,
  Category,
} from '@/core/domain'

export const DB_NAME = 'nexus-finance'
export const DB_VERSION = 1

/** App-level settings + security material kept in a single meta store. */
export interface MetaRecord {
  key: string
  value: unknown
}

interface NexusDB extends DBSchema {
  transactions: {
    key: string
    value: Transaction
    indexes: { 'by-date': string; 'by-category': string; 'by-wallet': string }
  }
  wallets: { key: string; value: WalletAccount }
  cards: { key: string; value: CreditCard }
  bills: { key: string; value: Bill }
  goals: { key: string; value: Goal }
  subscriptions: { key: string; value: Subscription }
  installments: { key: string; value: Installment }
  investments: { key: string; value: Investment }
  categories: { key: string; value: Category }
  meta: { key: string; value: MetaRecord }
}

export type NexusStore =
  | 'transactions'
  | 'wallets'
  | 'cards'
  | 'bills'
  | 'goals'
  | 'subscriptions'
  | 'installments'
  | 'investments'
  | 'categories'

let dbPromise: Promise<IDBPDatabase<NexusDB>> | null = null

export function getDB(): Promise<IDBPDatabase<NexusDB>> {
  if (!dbPromise) {
    dbPromise = openDB<NexusDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('transactions')) {
          const tx = db.createObjectStore('transactions', { keyPath: 'id' })
          tx.createIndex('by-date', 'date')
          tx.createIndex('by-category', 'categoryId')
          tx.createIndex('by-wallet', 'walletId')
        }
        for (const name of [
          'wallets',
          'cards',
          'bills',
          'goals',
          'subscriptions',
          'installments',
          'investments',
          'categories',
          'meta',
        ] as const) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: name === 'meta' ? 'key' : 'id' })
          }
        }
      },
    })
  }
  return dbPromise
}

/** Wipe every store — used by "apagar dados" in settings. */
export async function clearAllData(): Promise<void> {
  const db = await getDB()
  const stores = [...db.objectStoreNames]
  const tx = db.transaction(stores, 'readwrite')
  await Promise.all(stores.map((s) => tx.objectStore(s).clear()))
  await tx.done
}

export type { NexusDB }
