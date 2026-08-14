import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/shared/layout/AppShell'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { TransactionsPage } from '@/features/transactions/TransactionsPage'
import { WalletsPage } from '@/features/wallets/WalletsPage'
import { TimelinePage } from '@/features/timeline/TimelinePage'
import { CardsPage } from '@/features/cards/CardsPage'
import { BillsPage } from '@/features/bills/BillsPage'
import { GoalsPage } from '@/features/goals/GoalsPage'
import { InvestmentsPage } from '@/features/investments/InvestmentsPage'
import { SubscriptionsPage } from '@/features/subscriptions/SubscriptionsPage'
import { InstallmentsPage } from '@/features/installments/InstallmentsPage'
import { ReportsPage } from '@/features/reports/ReportsPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'transacoes', element: <TransactionsPage /> },
      { path: 'carteiras', element: <WalletsPage /> },
      { path: 'timeline', element: <TimelinePage /> },
      { path: 'cartoes', element: <CardsPage /> },
      { path: 'contas', element: <BillsPage /> },
      { path: 'metas', element: <GoalsPage /> },
      { path: 'investimentos', element: <InvestmentsPage /> },
      { path: 'assinaturas', element: <SubscriptionsPage /> },
      { path: 'parcelamentos', element: <InstallmentsPage /> },
      { path: 'relatorios', element: <ReportsPage /> },
      { path: 'config', element: <SettingsPage /> },
    ],
  },
])
