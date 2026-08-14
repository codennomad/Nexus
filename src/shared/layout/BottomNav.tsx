import { NavLink } from 'react-router'
import { NAV_ITEMS } from './nav'
import { cn } from '@/shared/lib/cn'

export function BottomNav() {
  const items = NAV_ITEMS.filter((i) => i.primary)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-s1/80 backdrop-blur-xl pb-safe lg:hidden">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-accent' : 'text-faint'
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
