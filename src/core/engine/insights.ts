import { formatBRL, type Cents } from '@/core/domain'
import {
  computeDashboard,
  categoryTotals,
  monthTransactions,
  type FinanceSnapshot,
} from './calculations'

export type InsightTone = 'positive' | 'negative' | 'neutral' | 'warning'

export interface Insight {
  id: string
  tone: InsightTone
  icon: string // lucide key handled at UI layer
  message: string
}

const roundPct = (n: number) => Math.abs(Math.round(n))

/**
 * Derives human-readable insights from the snapshot. Pure — same input yields
 * the same messages, so it is unit-testable.
 */
export function generateInsights(snap: FinanceSnapshot): Insight[] {
  const ref = snap.now ?? new Date()
  const m = computeDashboard(snap)
  const out: Insight[] = []

  // Commitment ratio
  if (m.receitasMes > 0) {
    const ratio = (m.saldoComprometido / m.receitasMes) * 100
    if (ratio >= 60) {
      out.push({
        id: 'commitment',
        tone: ratio >= 85 ? 'negative' : 'warning',
        icon: 'gauge',
        message: `Você já comprometeu ${roundPct(ratio)}% da sua renda mensal.`,
      })
    }
  }

  // Spend trend vs last month
  if (m.despesasMesAnterior > 0) {
    const v = m.variacaoDespesaPct
    if (v >= 8) {
      out.push({
        id: 'spend-up',
        tone: 'negative',
        icon: 'trending-up',
        message: `Seus gastos subiram ${roundPct(v)}% em relação ao mês passado.`,
      })
    } else if (v <= -8) {
      out.push({
        id: 'spend-down',
        tone: 'positive',
        icon: 'trending-down',
        message: `Seus gastos caíram ${roundPct(v)}% em relação ao mês passado.`,
      })
    }
  }

  // Category with biggest jump
  const catUp = biggestCategoryJump(snap)
  if (catUp) out.push(catUp)

  // Projection
  if (m.previsaoEconomiaMes > 0) {
    out.push({
      id: 'projection-save',
      tone: 'positive',
      icon: 'piggy-bank',
      message: `No ritmo atual, você deve economizar ${formatBRL(m.previsaoEconomiaMes)} até o fim do mês.`,
    })
  } else if (m.previsaoEconomiaMes < 0) {
    out.push({
      id: 'projection-negative',
      tone: 'warning',
      icon: 'alert-triangle',
      message: `No ritmo atual, você fecharia o mês ${formatBRL(-m.previsaoEconomiaMes)} no vermelho.`,
    })
  }

  // Champion category
  if (m.categoriaCampea) {
    out.push({
      id: 'top-category',
      tone: 'neutral',
      icon: 'crown',
      message: `Seu maior gasto do mês foi ${m.categoriaCampea.name} (${formatBRL(m.categoriaCampea.totalCents)}).`,
    })
  }

  // Free cash health
  if (m.dinheiroLivre < 0) {
    out.push({
      id: 'free-negative',
      tone: 'negative',
      icon: 'alert-triangle',
      message: `Seu dinheiro livre está negativo em ${formatBRL(-m.dinheiroLivre)} após compromissos.`,
    })
  }

  void ref
  return out.slice(0, 5)
}

function biggestCategoryJump(snap: FinanceSnapshot): Insight | null {
  const ref = snap.now ?? new Date()
  const prev = new Date(ref.getFullYear(), ref.getMonth() - 1, 1)
  const cur = categoryTotals(monthTransactions(snap.transactions, ref), snap.categories)
  const before = categoryTotals(monthTransactions(snap.transactions, prev), snap.categories)
  const beforeMap = new Map<string, Cents>(before.map((c) => [c.categoryId, c.totalCents]))

  let best: { name: string; pct: number } | null = null
  for (const c of cur) {
    const prevTotal = beforeMap.get(c.categoryId) ?? 0
    if (prevTotal <= 0) continue
    const p = ((c.totalCents - prevTotal) / prevTotal) * 100
    if (p >= 25 && (!best || p > best.pct)) best = { name: c.name, pct: p }
  }
  if (!best) return null
  return {
    id: 'category-jump',
    tone: 'warning',
    icon: 'arrow-up-right',
    message: `Você gastou ${roundPct(best.pct)}% a mais com ${best.name} este mês.`,
  }
}
