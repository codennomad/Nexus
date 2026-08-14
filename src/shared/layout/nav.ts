import {
  LayoutDashboard,
  ArrowLeftRight,
  GitCommitHorizontal,
  Wallet,
  CreditCard,
  ReceiptText,
  Target,
  TrendingUp,
  Repeat,
  Layers,
  PieChart,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Show in the mobile bottom bar (space is limited). */
  primary?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, primary: true },
  { to: '/transacoes', label: 'Transações', icon: ArrowLeftRight, primary: true },
  { to: '/timeline', label: 'Timeline', icon: GitCommitHorizontal, primary: true },
  { to: '/carteiras', label: 'Carteiras', icon: Wallet, primary: true },
  { to: '/cartoes', label: 'Cartões', icon: CreditCard },
  { to: '/contas', label: 'Contas', icon: ReceiptText },
  { to: '/metas', label: 'Metas', icon: Target },
  { to: '/investimentos', label: 'Investimentos', icon: TrendingUp },
  { to: '/assinaturas', label: 'Assinaturas', icon: Repeat },
  { to: '/parcelamentos', label: 'Parcelamentos', icon: Layers },
  { to: '/relatorios', label: 'Relatórios', icon: PieChart },
  { to: '/config', label: 'Configurações', icon: Settings },
]
