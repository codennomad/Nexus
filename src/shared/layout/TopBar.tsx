import { Search } from 'lucide-react'
import { useUI } from '@/app/store/ui'
import { NexusMark } from './Sidebar'

export function TopBar({ title }: { title: string }) {
  const setSearchOpen = useUI((s) => s.setSearchOpen)
  return (
    <header className="sticky top-0 z-20 -mx-4 mb-4 flex items-center gap-3 border-b border-[var(--color-border)] bg-void/70 px-4 py-3 backdrop-blur-xl pt-safe lg:mx-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
      <div className="flex items-center gap-2 lg:hidden">
        <NexusMark size={26} />
      </div>
      <h1 className="flex-1 text-lg font-semibold tracking-tight lg:text-2xl">{title}</h1>
      <button
        onClick={() => setSearchOpen(true)}
        className="flex h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-s2 px-3 text-sm text-muted transition-colors hover:border-[var(--color-border-hi)] hover:text-text"
      >
        <Search size={16} />
        <span className="hidden lg:inline">Buscar…</span>
        <kbd className="num ml-2 hidden rounded bg-white/5 px-1.5 py-0.5 text-[10px] lg:inline">
          ⌘K
        </kbd>
      </button>
    </header>
  )
}
