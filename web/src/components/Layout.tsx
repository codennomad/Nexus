import { NavLink, Outlet } from 'react-router-dom'
import './Layout.css'

const NAV = [
  { to: '/',        icon: '◈', label: 'OVERVIEW', end: true  },
  { to: '/claude',  icon: '◎', label: 'CLAUDE',   end: false },
  { to: '/github',  icon: '⬡', label: 'GITHUB',   end: false },
  { to: '/settings',icon: '◐', label: 'SETTINGS', end: false },
]

export default function Layout() {
  return (
    <div className="layout">
      <div className="bg-grid" />
      <div className="bg-radial" />

      {/* Ambient blobs */}
      <div className="blob blob--sky" />
      <div className="blob blob--violet" />

      {/* Desktop sidebar */}
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <svg width="28" height="28" viewBox="0 0 512 512" fill="none">
              <circle cx="256" cy="256" r="240" stroke="url(#sg1)" strokeWidth="2" opacity="0.5"/>
              <text x="256" y="310" fontFamily="'Space Grotesk'" fontSize="240" fontWeight="700"
                    fill="url(#sg1)" textAnchor="middle">N</text>
              <defs>
                <linearGradient id="sg1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8"/>
                  <stop offset="100%" stopColor="#a78bfa"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <div className="sidebar__name">NEXUS</div>
            <div className="sidebar__sub t-label">AI METRICS HUB</div>
          </div>
        </div>

        <nav className="sidebar__nav">
          {NAV.map(({ to, icon, label, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              <span className="nav-link__icon">{icon}</span>
              <span className="nav-link__label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__version t-caption">v1.0.0</div>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="bottom-nav">
        {NAV.map(({ to, icon, label, end }) => (
          <NavLink
            key={to} to={to} end={end}
            className={({ isActive }) => `bnav-link ${isActive ? 'bnav-link--active' : ''}`}
          >
            <span className="bnav-icon">{icon}</span>
            <span className="bnav-label">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
