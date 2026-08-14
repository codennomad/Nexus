import { Outlet } from 'react-router'
import { Plus } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { GlobalSearch } from './GlobalSearch'
import { useUI } from '@/app/store/ui'
import { QuickEntry } from '@/features/quick-entry/QuickEntry'
import { PWAPrompt } from '@/shared/pwa/PWAPrompt'

export function AppShell() {
  const openQuick = useUI((s) => s.openQuick)

  return (
    <div className="min-h-dvh">
      <Sidebar />

      <main className="scroll-area mx-auto min-h-dvh max-w-5xl px-4 pb-nav pt-2 lg:pb-10 lg:pl-64 lg:pr-8">
        <Outlet />
      </main>

      {/* Floating quick-entry button */}
      <button
        onClick={() => openQuick('expense')}
        aria-label="Lançamento rápido"
        className="glow-accent fixed bottom-24 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-void shadow-lg transition-all hover:brightness-110 active:scale-90 lg:bottom-8 lg:right-8 lg:h-16 lg:w-16"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      <BottomNav />
      <QuickEntry />
      <GlobalSearch />
      <PWAPrompt />
    </div>
  )
}
