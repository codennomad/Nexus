import { create } from 'zustand'
import { nanoid } from 'nanoid'
import {
  walletDelta,
  installmentValue,
  remainingCount,
  type WalletAccount,
  type Transaction,
  type NewTransaction,
  type CreditCard,
  type Bill,
  type Goal,
  type Subscription,
  type Installment,
  type Investment,
  type Category,
} from '@/core/domain'
import {
  walletRepo,
  transactionRepo,
  cardRepo,
  billRepo,
  goalRepo,
  subscriptionRepo,
  installmentRepo,
  investmentRepo,
  categoryRepo,
} from '@/core/data/repositories'
import { getDB } from '@/core/data/db'
import { ensureBaseData } from '@/core/data/seed'
import { emitDirty, type SyncStore } from '@/core/data/sync-engine'

interface FinanceState {
  loaded: boolean
  wallets: WalletAccount[]
  transactions: Transaction[]
  cards: CreditCard[]
  bills: Bill[]
  goals: Goal[]
  subscriptions: Subscription[]
  installments: Installment[]
  investments: Investment[]
  categories: Category[]

  load: () => Promise<void>
  refresh: () => Promise<void>
  addTransaction: (data: NewTransaction) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  /** Settle a pending ("a pagar") transaction — now it hits the wallet balance. */
  settleTransaction: (id: string) => Promise<void>
  upsertCategory: (cat: Category) => Promise<void>
  removeCategory: (id: string) => Promise<void>
  addWallet: (data: Omit<WalletAccount, 'id' | 'createdAt'>) => Promise<void>
  updateWallet: (wallet: WalletAccount) => Promise<void>
  deleteWallet: (id: string) => Promise<void>

  upsertCard: (card: CreditCard) => Promise<void>
  removeCard: (id: string) => Promise<void>
  upsertBill: (bill: Bill) => Promise<void>
  removeBill: (id: string) => Promise<void>
  payBill: (id: string, walletId: string) => Promise<void>
  upsertGoal: (goal: Goal) => Promise<void>
  removeGoal: (id: string) => Promise<void>
  contributeGoal: (id: string, cents: number) => Promise<void>
  upsertSubscription: (sub: Subscription) => Promise<void>
  removeSubscription: (id: string) => Promise<void>
  upsertInstallment: (inst: Installment) => Promise<void>
  removeInstallment: (id: string) => Promise<void>
  payInstallment: (id: string, walletId: string) => Promise<void>
  upsertInvestment: (inv: Investment) => Promise<void>
  removeInvestment: (id: string) => Promise<void>
}

// Singleton guard: React StrictMode invokes the load effect twice in dev, which
// would race ensureBaseData() and double-write. Share one in-flight promise.
let loadPromise: Promise<void> | null = null

const now = () => Date.now()
/** Carimba updatedAt para o LWW do sync (sempre; o emit só age se o sync estiver on). */
function stamp<T extends { id: string }>(obj: T): T & { updatedAt: number } {
  return { ...obj, updatedAt: now() }
}

/** Apply signed deltas to wallets, persist, and notify sync of each change. */
async function applyDeltas(
  wallets: WalletAccount[],
  tx: Transaction,
  direction: 1 | -1
): Promise<WalletAccount[]> {
  const changed: (WalletAccount & { updatedAt: number })[] = []
  const next = wallets.map((w) => {
    const delta = walletDelta(tx, w.id) * direction
    if (delta === 0) return w
    const updated = stamp({ ...w, balanceCents: w.balanceCents + delta })
    changed.push(updated)
    return updated
  })
  if (changed.length) {
    await walletRepo.putMany(changed)
    for (const w of changed) emitDirty('wallets', w.id, false, w.updatedAt)
  }
  return next
}

async function doLoad(set: (partial: Partial<FinanceState>) => void): Promise<void> {
  await getDB()
  await ensureBaseData()
  await readAll(set, true)
}

async function readAll(set: (partial: Partial<FinanceState>) => void, markLoaded = false): Promise<void> {
  const [wallets, transactions, cards, bills, goals, subscriptions, installments, investments, categories] =
    await Promise.all([
      walletRepo.all(),
      transactionRepo.allSorted(),
      cardRepo.all(),
      billRepo.all(),
      goalRepo.all(),
      subscriptionRepo.all(),
      installmentRepo.all(),
      investmentRepo.all(),
      categoryRepo.all(),
    ])
  set({
    ...(markLoaded ? { loaded: true } : {}),
    wallets,
    transactions,
    cards,
    bills,
    goals,
    subscriptions,
    installments,
    investments,
    categories,
  })
}

/** Persist an entity, notify sync, then return it. */
async function save<T extends { id: string }>(
  repo: { put: (v: T) => Promise<T> },
  store: SyncStore,
  entity: T
): Promise<T> {
  const stamped = stamp(entity)
  await repo.put(stamped)
  emitDirty(store, entity.id, false, stamped.updatedAt)
  return stamped
}

export const useFinance = create<FinanceState>((set, get) => ({
  loaded: false,
  wallets: [],
  transactions: [],
  cards: [],
  bills: [],
  goals: [],
  subscriptions: [],
  installments: [],
  investments: [],
  categories: [],

  load: async () => {
    if (loadPromise) return loadPromise
    loadPromise = doLoad(set)
    return loadPromise
  },

  /** Re-reads all repos into state (used after a sync pull applies remote data). */
  refresh: async () => {
    await readAll(set)
  },

  addTransaction: async (data) => {
    const tx = stamp({ ...data, id: nanoid(), createdAt: new Date().toISOString() } as Transaction)
    await transactionRepo.put(tx)
    emitDirty('transactions', tx.id, false, tx.updatedAt)
    // Pending ("a pagar") transactions don't touch the balance until settled.
    const wallets = tx.status === 'pending' ? get().wallets : await applyDeltas(get().wallets, tx, 1)
    set((s) => ({
      wallets,
      transactions: [tx, ...s.transactions].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
      ),
    }))
  },

  deleteTransaction: async (id) => {
    const tx = get().transactions.find((t) => t.id === id)
    if (!tx) return
    await transactionRepo.remove(id)
    emitDirty('transactions', id, true, now())
    // A pending tx never affected the balance, so nothing to reverse.
    const wallets = tx.status === 'pending' ? get().wallets : await applyDeltas(get().wallets, tx, -1)
    set((s) => ({ wallets, transactions: s.transactions.filter((t) => t.id !== id) }))
  },

  settleTransaction: async (id) => {
    const tx = get().transactions.find((t) => t.id === id)
    if (!tx || tx.status !== 'pending') return
    const paid = stamp({ ...tx, status: 'paid' } as Transaction)
    await transactionRepo.put(paid)
    emitDirty('transactions', id, false, paid.updatedAt)
    const wallets = await applyDeltas(get().wallets, paid, 1)
    set((s) => ({ wallets, transactions: s.transactions.map((t) => (t.id === id ? paid : t)) }))
  },

  // Categories are local-only taxonomy (not synced); Yumi & friends live here.
  upsertCategory: async (cat) => {
    await categoryRepo.put(cat)
    set((s) => ({ categories: upsert(s.categories, cat) }))
  },
  removeCategory: async (id) => {
    await categoryRepo.remove(id)
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }))
  },

  addWallet: async (data) => {
    const wallet = await save(walletRepo, 'wallets', {
      ...data,
      id: nanoid(),
      createdAt: new Date().toISOString(),
    } as WalletAccount)
    set((s) => ({ wallets: [...s.wallets, wallet] }))
  },

  updateWallet: async (wallet) => {
    const saved = await save(walletRepo, 'wallets', wallet)
    set((s) => ({ wallets: s.wallets.map((w) => (w.id === saved.id ? saved : w)) }))
  },

  deleteWallet: async (id) => {
    await walletRepo.remove(id)
    emitDirty('wallets', id, true, now())
    set((s) => ({ wallets: s.wallets.filter((w) => w.id !== id) }))
  },

  upsertCard: async (card) => {
    const saved = await save(cardRepo, 'cards', card)
    set((s) => ({ cards: upsert(s.cards, saved) }))
  },
  removeCard: async (id) => {
    await cardRepo.remove(id)
    emitDirty('cards', id, true, now())
    set((s) => ({ cards: s.cards.filter((c) => c.id !== id) }))
  },

  upsertBill: async (bill) => {
    const saved = await save(billRepo, 'bills', bill)
    set((s) => ({ bills: upsert(s.bills, saved) }))
  },
  removeBill: async (id) => {
    await billRepo.remove(id)
    emitDirty('bills', id, true, now())
    set((s) => ({ bills: s.bills.filter((b) => b.id !== id) }))
  },
  payBill: async (id, walletId) => {
    const bill = get().bills.find((b) => b.id === id)
    if (!bill) return
    await get().addTransaction({
      type: 'expense',
      amountCents: bill.amountCents,
      date: new Date().toISOString().slice(0, 10),
      categoryId: bill.categoryId,
      walletId,
      method: 'boleto',
      description: bill.name,
      tags: [],
      billId: bill.id,
    })
    const saved = await save(billRepo, 'bills', { ...bill, status: 'paid', paidAt: new Date().toISOString() })
    set((s) => ({ bills: upsert(s.bills, saved) }))
  },

  upsertGoal: async (goal) => {
    const saved = await save(goalRepo, 'goals', goal)
    set((s) => ({ goals: upsert(s.goals, saved) }))
  },
  removeGoal: async (id) => {
    await goalRepo.remove(id)
    emitDirty('goals', id, true, now())
    set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }))
  },
  contributeGoal: async (id, cents) => {
    const goal = get().goals.find((g) => g.id === id)
    if (!goal) return
    const saved = await save(goalRepo, 'goals', {
      ...goal,
      savedCents: Math.max(0, goal.savedCents + cents),
    })
    set((s) => ({ goals: upsert(s.goals, saved) }))
  },

  upsertSubscription: async (sub) => {
    const saved = await save(subscriptionRepo, 'subscriptions', sub)
    set((s) => ({ subscriptions: upsert(s.subscriptions, saved) }))
  },
  removeSubscription: async (id) => {
    await subscriptionRepo.remove(id)
    emitDirty('subscriptions', id, true, now())
    set((s) => ({ subscriptions: s.subscriptions.filter((x) => x.id !== id) }))
  },

  upsertInstallment: async (inst) => {
    const saved = await save(installmentRepo, 'installments', inst)
    set((s) => ({ installments: upsert(s.installments, saved) }))
  },
  removeInstallment: async (id) => {
    await installmentRepo.remove(id)
    emitDirty('installments', id, true, now())
    set((s) => ({ installments: s.installments.filter((x) => x.id !== id) }))
  },
  payInstallment: async (id, walletId) => {
    const inst = get().installments.find((x) => x.id === id)
    if (!inst || remainingCount(inst) <= 0) return
    await get().addTransaction({
      type: 'expense',
      amountCents: installmentValue(inst),
      date: new Date().toISOString().slice(0, 10),
      categoryId: inst.categoryId,
      walletId,
      cardId: inst.cardId,
      method: inst.cardId ? 'card' : 'pix',
      description: `${inst.description} (${inst.paidCount + 1}/${inst.installments})`,
      tags: [],
      installmentId: inst.id,
    })
    const saved = await save(installmentRepo, 'installments', { ...inst, paidCount: inst.paidCount + 1 })
    set((s) => ({ installments: upsert(s.installments, saved) }))
  },

  upsertInvestment: async (inv) => {
    const saved = await save(investmentRepo, 'investments', inv)
    set((s) => ({ investments: upsert(s.investments, saved) }))
  },
  removeInvestment: async (id) => {
    await investmentRepo.remove(id)
    emitDirty('investments', id, true, now())
    set((s) => ({ investments: s.investments.filter((x) => x.id !== id) }))
  },
}))

/** Replace an entity by id if present, otherwise append. */
function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((x) => x.id === item.id)
  if (idx === -1) return [...list, item]
  const next = list.slice()
  next[idx] = item
  return next
}
