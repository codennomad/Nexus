import { NavLink } from 'react-router'
import { NAV_ITEMS } from './nav'
import { cn } from '@/shared/lib/cn'

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[var(--color-border)] bg-s1/60 px-3 py-6 backdrop-blur-xl lg:flex">
      <div className="mb-8 flex items-center gap-2.5 px-3">
        <NexusMark />
        <span className="text-lg font-semibold tracking-tight">Nexus</span>
      </div>
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all',
                isActive
                  ? 'bg-[var(--color-accent-dim)] font-medium text-accent'
                  : 'text-muted hover:bg-white/5 hover:text-text'
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-3">
        <p className="section-label">Offline-first · v0.1</p>
      </div>
    </aside>
  )
}

export function NexusMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0">
      <defs>
        <linearGradient id="nx" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b7dff" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0c0e12" />
      <path
        d="M20 44 V20 L44 44 V20"
        stroke="url(#nx)"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}
