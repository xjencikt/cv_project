import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  MapPin, LogOut, FileText, Search, LayoutDashboard,
  User, Sparkles, Menu, X, Sun, Moon, Coins,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const NAV_LINKS = [
  { to: '/app',       label: 'Optimizer', Icon: Sparkles },
  { to: '/cv',        label: 'Build CV',  Icon: FileText  },
  { to: '/jobs',      label: 'Find jobs', Icon: Search    },
  { to: '/dashboard', label: 'History',   Icon: LayoutDashboard },
  { to: '/profile',   label: 'Profile',   Icon: User      },
]

export default function AppNav({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const location = useLocation()
  const credits = user?.credits ?? 0

  const isActive = (to) => location.pathname === to

  return (
    <header className="sticky top-0 z-40 board-frame">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

        {/* ── Left: logo + desktop nav ── */}
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-1.5 shrink-0">
            <MapPin size={18} style={{ color: '#e63946' }} />
            <span className="font-chalk text-xl font-bold chalk-text">TackBoard</span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <span className="text-chalk-dim opacity-30 mr-2">|</span>
            {NAV_LINKS.map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-sm font-sans transition-colors duration-150 ${
                  isActive(to)
                    ? 'text-chalk font-medium nav-active-link'
                    : 'text-chalk-dim hover:text-chalk'
                }`}
              >
                <Icon size={13} />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {/* ── Right: credits, theme toggle, logout, hamburger ── */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className={`credit-badge ${credits <= 0 ? 'credit-badge-empty' : ''}`}>
            <Coins size={12} />
            <span className="hidden sm:inline">{credits} credit{credits !== 1 ? 's' : ''}</span>
            <span className="sm:hidden">{credits} cr</span>
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggle}
            className="flex items-center justify-center w-8 h-8 rounded transition-colors text-chalk-dim hover:text-chalk"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Desktop: email + logout */}
          {user?.email && (
            <span className="text-sm text-chalk-dim opacity-60 hidden lg:block font-sans truncate max-w-[160px]">
              {user.email}
            </span>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="hidden md:flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans"
            aria-label="Logout"
          >
            <LogOut size={14} />
            <span>Leave</span>
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen(o => !o)}
            className="md:hidden flex items-center justify-center w-8 h-8 rounded text-chalk-dim hover:text-chalk transition-colors"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown ── */}
      {menuOpen && (
        <div className="md:hidden mobile-menu border-t border-chalk-dim border-opacity-20">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-sans transition-colors ${
                  isActive(to)
                    ? 'text-chalk font-medium nav-active-link'
                    : 'text-chalk-dim hover:text-chalk'
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
            <div className="mt-2 pt-2 border-t border-chalk-dim border-opacity-20">
              {user?.email && (
                <p className="px-3 py-1 text-xs text-chalk-dim opacity-60 font-sans truncate">{user.email}</p>
              )}
              <button
                type="button"
                onClick={() => { setMenuOpen(false); onLogout() }}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm text-chalk-dim hover:text-chalk transition-colors font-sans"
              >
                <LogOut size={15} />
                Leave
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
