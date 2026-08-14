import { nanoid } from 'nanoid'
import {
  DEFAULT_CATEGORIES,
  toCents,
  walletDelta,
  type WalletAccount,
  type Transaction,
  type TransactionType,
  type TransactionMethod,
  type CreditCard,
  type Bill,
  type Goal,
  type Subscription,
  type Installment,
  type Investment,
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
} from './repositories'

const iso = (d: Date) => d.toISOString().slice(0, 10)

/** A date `day` of the given month offset from now (0 = this month, -1 = last). */
function dayOf(monthOffset: number, day: number): string {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, day, 12, 0, 0)
  return iso(d)
}

/**
 * Categories introduced after the initial release. Existing users already have a
 * populated `categories` store, so the all-or-nothing seed below skips them —
 * these get added once, idempotently, without resurrecting ones the user deleted.
 */
const NEW_CATEGORY_IDS = ['cat-yumi']
const CAT_MIGRATION_KEY = 'nexus:catMigration'

async function ensureExtraCategories(): Promise<void> {
  try {
    if (localStorage.getItem(CAT_MIGRATION_KEY) === '1') return
    const existing = new Set((await categoryRepo.all()).map((c) => c.id))
    const toAdd = DEFAULT_CATEGORIES.filter(
      (c) => NEW_CATEGORY_IDS.includes(c.id) && !existing.has(c.id)
    )
    for (const c of toAdd) await categoryRepo.put(c)
    localStorage.setItem(CAT_MIGRATION_KEY, '1')
  } catch {
    // localStorage unavailable — safe to retry next boot.
  }
}

/**
 * Ensures the base taxonomy exists (default categories). Runs on every boot but
 * only writes when categories are missing. Does NOT create any demo money data —
 * the app starts empty so real values can be entered.
 */
export async function ensureBaseData(): Promise<void> {
  if ((await categoryRepo.count()) === 0) {
    await categoryRepo.putMany(DEFAULT_CATEGORIES)
  }
  await ensureExtraCategories()
}

/** Loads the full example dataset (wallets, transactions, cards…). Opt-in only. */
export async function seedDemoData(): Promise<void> {
  await categoryRepo.putMany(DEFAULT_CATEGORIES)

  // ── Wallets (opening balances; adjusted by tx deltas below) ──
  const now = new Date().toISOString()
  const wChecking: WalletAccount = {
    id: 'w-checking',
    name: 'Nubank',
    kind: 'checking',
    balanceCents: toCents(4200),
    color: '#8b7dff',
    includeInTotal: true,
    createdAt: now,
  }
  const wCash: WalletAccount = {
    id: 'w-cash',
    name: 'Dinheiro',
    kind: 'cash',
    balanceCents: toCents(180),
    color: '#34d399',
    includeInTotal: true,
    createdAt: now,
  }
  const wSavings: WalletAccount = {
    id: 'w-savings',
    name: 'Caixinha',
    kind: 'savings',
    balanceCents: toCents(7500),
    color: '#2dd4bf',
    includeInTotal: true,
    createdAt: now,
  }
  const wInvest: WalletAccount = {
    id: 'w-invest',
    name: 'Investimentos',
    kind: 'investment',
    balanceCents: toCents(23400),
    color: '#fbbf24',
    includeInTotal: true,
    createdAt: now,
  }
  const wallets = [wChecking, wCash, wSavings, wInvest]

  // ── Transactions ──
  const txs: Transaction[] = []
  const mk = (
    type: TransactionType,
    amount: number,
    date: string,
    categoryId: string,
    walletId: string,
    description: string,
    method: TransactionMethod = 'pix',
    extra: Partial<Transaction> = {}
  ): Transaction => ({
    id: nanoid(),
    type,
    amountCents: toCents(amount),
    date,
    categoryId,
    walletId,
    method,
    description,
    tags: [],
    createdAt: new Date(date + 'T12:00:00').toISOString(),
    ...extra,
  })

  // This month — income
  txs.push(mk('income', 6800, dayOf(0, 5), 'cat-salary', 'w-checking', 'Salário', 'transfer'))
  txs.push(mk('income', 1500, dayOf(0, 12), 'cat-freelance', 'w-checking', 'Freelance — landing page', 'pix'))

  // This month — expenses
  txs.push(mk('expense', 620, dayOf(0, 3), 'cat-market', 'w-checking', 'Mercado — Pão de Açúcar', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 89.9, dayOf(0, 4), 'cat-restaurant', 'w-checking', 'iFood', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 210, dayOf(0, 6), 'cat-transport', 'w-checking', 'Uber (mês)', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 55, dayOf(0, 7), 'cat-restaurant', 'w-cash', 'Almoço', 'cash'))
  txs.push(mk('expense', 320, dayOf(0, 8), 'cat-market', 'w-checking', 'Mercado — Assaí', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 149.9, dayOf(0, 9), 'cat-tech', 'w-checking', 'Teclado mecânico', 'pix'))
  txs.push(mk('expense', 44.9, dayOf(0, 10), 'cat-subscription', 'w-checking', 'Netflix', 'card', { cardId: 'card-nu', subscriptionId: 'sub-netflix' }))
  txs.push(mk('expense', 21.9, dayOf(0, 11), 'cat-subscription', 'w-checking', 'Spotify', 'card', { cardId: 'card-nu', subscriptionId: 'sub-spotify' }))
  txs.push(mk('expense', 130, dayOf(0, 13), 'cat-leisure', 'w-checking', 'Cinema + jantar', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 98, dayOf(0, 14), 'cat-health', 'w-checking', 'Farmácia', 'pix'))
  txs.push(mk('expense', 480, dayOf(0, 2), 'cat-bill', 'w-checking', 'Aluguel (parcial)', 'boleto', { billId: 'bill-rent' }))

  // Transfer this month
  txs.push(mk('transfer', 800, dayOf(0, 6), 'cat-savings', 'w-checking', 'Para a caixinha', 'transfer', { toWalletId: 'w-savings' }))

  // Last month — for comparison
  txs.push(mk('income', 6800, dayOf(-1, 5), 'cat-salary', 'w-checking', 'Salário', 'transfer'))
  txs.push(mk('expense', 540, dayOf(-1, 4), 'cat-market', 'w-checking', 'Mercado', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 260, dayOf(-1, 6), 'cat-restaurant', 'w-checking', 'Restaurantes', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 180, dayOf(-1, 8), 'cat-transport', 'w-checking', 'Transporte', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 66.8, dayOf(-1, 10), 'cat-subscription', 'w-checking', 'Assinaturas', 'card', { cardId: 'card-nu' }))
  txs.push(mk('expense', 1200, dayOf(-1, 2), 'cat-bill', 'w-checking', 'Aluguel', 'boleto'))

  // Recompute wallet balances from an opening baseline + deltas so they reconcile.
  for (const w of wallets) {
    const delta = txs.reduce((acc, tx) => acc + walletDelta(tx, w.id), 0)
    w.balanceCents = w.balanceCents + delta
  }

  await walletRepo.putMany(wallets)
  await transactionRepo.putMany(txs)

  // ── Cards ──
  const card: CreditCard = {
    id: 'card-nu',
    name: 'Nubank',
    limitCents: toCents(8000),
    closingDay: 28,
    dueDay: 5,
    brand: 'mastercard',
    color: '#8b7dff',
    walletId: 'w-checking',
    createdAt: now,
  }
  await cardRepo.putMany([card])

  // ── Bills ──
  const bills: Bill[] = [
    { id: 'bill-rent', name: 'Aluguel', amountCents: toCents(1200), dueDay: 10, categoryId: 'cat-home', status: 'pending', recurring: true, createdAt: now },
    { id: nanoid(), name: 'Energia', amountCents: toCents(180), dueDay: 15, categoryId: 'cat-home', status: 'pending', recurring: true, createdAt: now },
    { id: nanoid(), name: 'Internet', amountCents: toCents(110), dueDay: 20, categoryId: 'cat-home', status: 'pending', recurring: true, createdAt: now },
    { id: nanoid(), name: 'Água', amountCents: toCents(75), dueDay: 12, categoryId: 'cat-home', status: 'paid', recurring: true, paidAt: dayOf(0, 8), createdAt: now },
  ]
  await billRepo.putMany(bills)

  // ── Subscriptions ──
  const subs: Subscription[] = [
    { id: 'sub-netflix', name: 'Netflix', amountCents: toCents(44.9), cycle: 'monthly', nextChargeDate: dayOf(1, 10), startedAt: dayOf(-14, 10), categoryId: 'cat-subscription', color: '#e50914', createdAt: now },
    { id: 'sub-spotify', name: 'Spotify', amountCents: toCents(21.9), cycle: 'monthly', nextChargeDate: dayOf(1, 11), startedAt: dayOf(-20, 11), categoryId: 'cat-subscription', color: '#1db954', createdAt: now },
    { id: nanoid(), name: 'OpenAI', amountCents: toCents(20 * 5.2), cycle: 'monthly', nextChargeDate: dayOf(1, 18), startedAt: dayOf(-6, 18), categoryId: 'cat-tech', color: '#10a37f', createdAt: now },
  ]
  await subscriptionRepo.putMany(subs)

  // ── Installments ──
  const insts: Installment[] = [
    { id: nanoid(), description: 'Notebook', totalCents: toCents(6000), installments: 12, paidCount: 4, firstDate: dayOf(-4, 15), cardId: 'card-nu', categoryId: 'cat-tech', createdAt: now },
    { id: nanoid(), description: 'Celular', totalCents: toCents(3600), installments: 10, paidCount: 7, firstDate: dayOf(-7, 20), cardId: 'card-nu', categoryId: 'cat-tech', createdAt: now },
  ]
  await installmentRepo.putMany(insts)

  // ── Investments ──
  const invs: Investment[] = [
    { id: nanoid(), name: 'Tesouro Selic 2029', kind: 'tesouro', investedCents: toCents(10000), currentCents: toCents(10820), createdAt: now },
    { id: nanoid(), name: 'CDB 110% CDI', kind: 'cdb', investedCents: toCents(8000), currentCents: toCents(8460), createdAt: now },
    { id: nanoid(), name: 'Bitcoin', kind: 'crypto', investedCents: toCents(3000), currentCents: toCents(4120), createdAt: now },
  ]
  await investmentRepo.putMany(invs)

  // ── Goals ──
  const goals: Goal[] = [
    { id: nanoid(), name: 'Reserva de emergência', targetCents: toCents(30000), savedCents: toCents(18300), icon: 'savings', color: '#34d399', createdAt: now },
    { id: nanoid(), name: 'Viagem Japão', targetCents: toCents(15000), savedCents: toCents(4200), deadline: dayOf(8, 1), icon: 'travel', color: '#8b7dff', createdAt: now },
    { id: nanoid(), name: 'MacBook', targetCents: toCents(12000), savedCents: toCents(9100), icon: 'tech', color: '#60a5fa', createdAt: now },
  ]
  await goalRepo.putMany(goals)
}
