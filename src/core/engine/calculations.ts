import {
  sumCents,
  monthlyCost,
  installmentValue,
  remainingCount,
  type Cents,
  type WalletAccount,
  type Transaction,
  type Bill,
  type Subscription,
  type Installment,
  type Investment,
  type Category,
} from '@/core/domain'

export interface FinanceSnapshot {
  wallets: WalletAccount[]
  transactions: Transaction[]
  bills: Bill[]
  subscriptions: Subscription[]
  installments: Installment[]
  investments: Investment[]
  categories: Category[]
  /** Reference date (defaults to now) — injected for deterministic tests. */
  now?: Date
}

export interface CategoryTotal {
  categoryId: string
  name: string
  color: string
  icon: string
  totalCents: Cents
}

export interface DashboardMetrics {
  saldoAtual: Cents
  saldoComprometido: Cents
  dinheiroLivre: Cents
  investimentos: Cents
  reserva: Cents
  patrimonio: Cents
  receitasMes: Cents
  despesasMes: Cents
  economiaMes: Cents
  receitasMesAnterior: Cents
  despesasMesAnterior: Cents
  mediaDiaria: Cents
  previsaoDespesaMes: Cents
  previsaoEconomiaMes: Cents
  maiorGasto: Transaction | null
  categoriaCampea: CategoryTotal | null
  proximaConta: Bill | null
  variacaoDespesaPct: number // vs mês anterior
  variacaoEconomiaPct: number
}

// ── Date helpers ──────────────────────────────────
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function isSameMonth(iso: string, ref: Date): boolean {
  return iso.slice(0, 7) === monthKey(ref)
}

export function addMonths(ref: Date, delta: number): Date {
  return new Date(ref.getFullYear(), ref.getMonth() + delta, 1)
}

function daysInMonth(ref: Date): number {
  return new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate()
}

// ── Building blocks ───────────────────────────────
export function totalBalance(wallets: WalletAccount[]): Cents {
  return sumCents(wallets.filter((w) => w.includeInTotal).map((w) => w.balanceCents))
}

export function reserveBalance(wallets: WalletAccount[]): Cents {
  return sumCents(wallets.filter((w) => w.kind === 'savings').map((w) => w.balanceCents))
}

export function investmentsTotal(investments: Investment[]): Cents {
  return sumCents(investments.map((i) => i.currentCents))
}

export function monthTransactions(txs: Transaction[], ref: Date): Transaction[] {
  return txs.filter((t) => isSameMonth(t.date, ref))
}

export function incomeOf(txs: Transaction[]): Cents {
  return sumCents(txs.filter((t) => t.type === 'income').map((t) => t.amountCents))
}

export function expenseOf(txs: Transaction[]): Cents {
  return sumCents(txs.filter((t) => t.type === 'expense').map((t) => t.amountCents))
}

/**
 * Committed money still owed within the current cycle:
 * unpaid bills + remaining installment (one parcel each) + subscriptions +
 * pending ("a pagar") expenses that were logged but not yet paid.
 */
export function committedBalance(
  bills: Bill[],
  installments: Installment[],
  subscriptions: Subscription[],
  transactions: Transaction[] = []
): Cents {
  const unpaidBills = sumCents(
    bills.filter((b) => b.status !== 'paid').map((b) => b.amountCents)
  )
  const openInstallments = sumCents(
    installments.filter((i) => remainingCount(i) > 0).map((i) => installmentValue(i))
  )
  const subs = sumCents(subscriptions.map((s) => monthlyCost(s)))
  const pending = sumCents(
    transactions.filter((t) => t.status === 'pending' && t.type === 'expense').map((t) => t.amountCents)
  )
  return unpaidBills + openInstallments + subs + pending
}

export function categoryTotals(
  txs: Transaction[],
  categories: Category[],
  type: 'expense' | 'income' = 'expense'
): CategoryTotal[] {
  const byId = new Map<string, Cents>()
  for (const t of txs) {
    if (t.type !== type) continue
    byId.set(t.categoryId, (byId.get(t.categoryId) ?? 0) + t.amountCents)
  }
  const catMap = new Map(categories.map((c) => [c.id, c]))
  return [...byId.entries()]
    .map(([categoryId, totalCents]) => {
      const c = catMap.get(categoryId)
      return {
        categoryId,
        name: c?.name ?? 'Outros',
        color: c?.color ?? '#94a3b8',
        icon: c?.icon ?? 'other',
        totalCents,
      }
    })
    .sort((a, b) => b.totalCents - a.totalCents)
}

export function biggestExpense(txs: Transaction[]): Transaction | null {
  const expenses = txs.filter((t) => t.type === 'expense')
  if (!expenses.length) return null
  return expenses.reduce((max, t) => (t.amountCents > max.amountCents ? t : max))
}

export function nextBill(bills: Bill[], ref: Date): Bill | null {
  const pending = bills.filter((b) => b.status !== 'paid')
  if (!pending.length) return null
  const today = ref.getDate()
  // Closest upcoming dueDay (wrapping past-due to next month conceptually).
  return pending
    .slice()
    .sort((a, b) => {
      const da = a.dueDay >= today ? a.dueDay - today : a.dueDay - today + 31
      const db = b.dueDay >= today ? b.dueDay - today : b.dueDay - today + 31
      return da - db
    })[0]
}

function pct(current: Cents, previous: Cents): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return ((current - previous) / Math.abs(previous)) * 100
}

// ── Full dashboard ────────────────────────────────
export function computeDashboard(snap: FinanceSnapshot): DashboardMetrics {
  const ref = snap.now ?? new Date()
  const prev = addMonths(ref, -1)

  const thisMonth = monthTransactions(snap.transactions, ref)
  const lastMonth = monthTransactions(snap.transactions, prev)

  const receitasMes = incomeOf(thisMonth)
  const despesasMes = expenseOf(thisMonth)
  const receitasMesAnterior = incomeOf(lastMonth)
  const despesasMesAnterior = expenseOf(lastMonth)

  const saldoAtual = totalBalance(snap.wallets)
  const saldoComprometido = committedBalance(
    snap.bills,
    snap.installments,
    snap.subscriptions,
    snap.transactions
  )
  const investimentos = investmentsTotal(snap.investments)

  const dayOfMonth = Math.max(1, ref.getDate())
  const dim = daysInMonth(ref)
  const mediaDiaria = Math.round(despesasMes / dayOfMonth)
  const previsaoDespesaMes = mediaDiaria * dim
  const previsaoEconomiaMes = receitasMes - previsaoDespesaMes

  const cats = categoryTotals(thisMonth, snap.categories, 'expense')

  return {
    saldoAtual,
    saldoComprometido,
    dinheiroLivre: saldoAtual - saldoComprometido,
    investimentos,
    reserva: reserveBalance(snap.wallets),
    patrimonio: saldoAtual + investimentos,
    receitasMes,
    despesasMes,
    economiaMes: receitasMes - despesasMes,
    receitasMesAnterior,
    despesasMesAnterior,
    mediaDiaria,
    previsaoDespesaMes,
    previsaoEconomiaMes,
    maiorGasto: biggestExpense(thisMonth),
    categoriaCampea: cats[0] ?? null,
    proximaConta: nextBill(snap.bills, ref),
    variacaoDespesaPct: pct(despesasMes, despesasMesAnterior),
    variacaoEconomiaPct: pct(receitasMes - despesasMes, receitasMesAnterior - despesasMesAnterior),
  }
}

export interface MonthPoint {
  key: string
  label: string
  income: number
  expense: number
  net: number
}

const MONTH_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** Income/expense/net per month for the last `months` months (oldest first). */
export function monthlySeries(txs: Transaction[], ref: Date, months = 6): MonthPoint[] {
  const points: MonthPoint[] = []
  for (let i = months - 1; i >= 0; i--) {
    const d = addMonths(ref, -i)
    const key = monthKey(d)
    const monthTx = txs.filter((t) => t.date.slice(0, 7) === key)
    points.push({
      key,
      label: MONTH_ABBR[d.getMonth()],
      income: incomeOf(monthTx),
      expense: expenseOf(monthTx),
      net: incomeOf(monthTx) - expenseOf(monthTx),
    })
  }
  return points
}

/** Daily net cashflow series for the current month (for the dashboard chart). */
export interface DayFlow {
  date: string
  label: string
  income: number
  expense: number
  net: number
}

export function dailyFlow(txs: Transaction[], ref: Date): DayFlow[] {
  const dim = daysInMonth(ref)
  const y = ref.getFullYear()
  const m = ref.getMonth()
  const days: DayFlow[] = []
  for (let d = 1; d <= dim; d++) {
    const date = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ date, label: String(d), income: 0, expense: 0, net: 0 })
  }
  for (const t of txs) {
    if (!isSameMonth(t.date, ref)) continue
    const day = Number(t.date.slice(8, 10)) - 1
    if (day < 0 || day >= days.length) continue
    if (t.type === 'income') days[day].income += t.amountCents
    else if (t.type === 'expense') days[day].expense += t.amountCents
  }
  for (const d of days) d.net = d.income - d.expense
  return days
}
