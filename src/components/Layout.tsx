import type { ReactNode } from 'react'
import {
  FileText,
  History,
  LayoutDashboard,
  Moon,
  PencilRuler,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import type { Route } from '../hooks/useHashRoute'
import type { Theme } from '../types'
import { Brand } from './ui'

interface LayoutProps {
  route: Route
  theme: Theme
  onToggleTheme: () => void
  children: ReactNode
}

const NAV_ITEMS = [
  { href: '#/', label: 'Dashboard', icon: LayoutDashboard, match: ['dashboard'] },
  { href: '#/practice', label: 'Practice', icon: PencilRuler, match: ['practice'] },
  { href: '#/cv', label: 'CV Studio', icon: FileText, match: ['cv'] },
  { href: '#/history', label: 'History', icon: History, match: ['history', 'results'] },
] as const

function isActive(route: Route, match: readonly string[]): boolean {
  return match.includes(route.name)
}

export function Layout({ route, theme, onToggleTheme, children }: LayoutProps) {
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('main-content')
          main?.focus()
          main?.scrollIntoView()
        }}
      >
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Sidebar">
        <div className="sidebar-top">
          <Brand />
          <nav className="nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = isActive(route, item.match)
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`nav-item${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={19} aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              )
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <ShieldCheck size={18} aria-hidden="true" />
            <p>
              A study aid, not a certification. Scores help you choose what to practise next.
            </p>
          </div>
          <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label={themeLabel}>
            {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      </aside>

      <header className="mobile-topbar">
        <Brand />
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={themeLabel}
        >
          {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </button>
      </header>

      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>

      <nav className="mobile-nav" aria-label="Primary mobile">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = isActive(route, item.match)
          return (
            <a
              key={item.href}
              href={item.href}
              className={`mobile-nav-item${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          )
        })}
      </nav>
    </div>
  )
}
