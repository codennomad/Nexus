import type { LucideIcon } from 'lucide-react'
import {
  ShoppingCart,
  UtensilsCrossed,
  Car,
  Home,
  Sparkles,
  HeartPulse,
  GraduationCap,
  Cpu,
  Repeat,
  TrendingUp,
  Banknote,
  Briefcase,
  Gift,
  Plane,
  Wallet,
  ReceiptText,
  ArrowLeftRight,
  PiggyBank,
} from 'lucide-react'

export type CategoryKind = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  icon: string // lucide icon key (see CATEGORY_ICONS)
  color: string
  kind: CategoryKind
}

/** Map of icon keys → lucide components so we can persist a string id in the DB. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  market: ShoppingCart,
  restaurant: UtensilsCrossed,
  transport: Car,
  home: Home,
  leisure: Sparkles,
  health: HeartPulse,
  education: GraduationCap,
  tech: Cpu,
  subscription: Repeat,
  investment: TrendingUp,
  salary: Banknote,
  freelance: Briefcase,
  gift: Gift,
  travel: Plane,
  other: Wallet,
  bill: ReceiptText,
  transfer: ArrowLeftRight,
  savings: PiggyBank,
}

export function categoryIcon(key: string): LucideIcon {
  return CATEGORY_ICONS[key] ?? Wallet
}

/** Seed set (PT-BR) used on first boot. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-market', name: 'Mercado', icon: 'market', color: '#34d399', kind: 'expense' },
  { id: 'cat-restaurant', name: 'Restaurante', icon: 'restaurant', color: '#fb923c', kind: 'expense' },
  { id: 'cat-transport', name: 'Transporte', icon: 'transport', color: '#60a5fa', kind: 'expense' },
  { id: 'cat-home', name: 'Casa', icon: 'home', color: '#a78bfa', kind: 'expense' },
  { id: 'cat-leisure', name: 'Lazer', icon: 'leisure', color: '#f472b6', kind: 'expense' },
  { id: 'cat-health', name: 'Saúde', icon: 'health', color: '#f87171', kind: 'expense' },
  { id: 'cat-education', name: 'Educação', icon: 'education', color: '#38bdf8', kind: 'expense' },
  { id: 'cat-tech', name: 'Tecnologia', icon: 'tech', color: '#818cf8', kind: 'expense' },
  { id: 'cat-subscription', name: 'Assinaturas', icon: 'subscription', color: '#c084fc', kind: 'expense' },
  { id: 'cat-bill', name: 'Contas', icon: 'bill', color: '#fbbf24', kind: 'expense' },
  { id: 'cat-travel', name: 'Viagem', icon: 'travel', color: '#2dd4bf', kind: 'expense' },
  { id: 'cat-yumi', name: 'Yumi', icon: 'gift', color: '#fb7185', kind: 'expense' },
  { id: 'cat-other-exp', name: 'Outros', icon: 'other', color: '#94a3b8', kind: 'expense' },
  { id: 'cat-salary', name: 'Salário', icon: 'salary', color: '#34d399', kind: 'income' },
  { id: 'cat-freelance', name: 'Freelance', icon: 'freelance', color: '#22d3ee', kind: 'income' },
  { id: 'cat-investment-in', name: 'Investimentos', icon: 'investment', color: '#4ade80', kind: 'income' },
  { id: 'cat-gift-in', name: 'Presente', icon: 'gift', color: '#f0abfc', kind: 'income' },
  { id: 'cat-other-in', name: 'Outras receitas', icon: 'other', color: '#94a3b8', kind: 'income' },
]
