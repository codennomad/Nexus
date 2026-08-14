import { getDB } from '../db'
import { createRepository } from './base-repo'
import type { Transaction } from '@/core/domain'

const base = createRepository('transactions')

export const transactionRepo = {
  ...base,

  /** Transactions within an inclusive ISO date range, newest first. */
  async between(startISO: string, endISO: string): Promise<Transaction[]> {
    const db = await getDB()
    const range = IDBKeyRange.bound(startISO, endISO)
    const rows = await db.getAllFromIndex('transactions', 'by-date', range)
    return rows.sort((a, b) => b.date.localeCompare(a.date))
  },

  /** All transactions, newest first. */
  async allSorted(): Promise<Transaction[]> {
    const rows = await base.all()
    return rows.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  },
}
