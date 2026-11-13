import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

// Decorative nav links from the Figma top bar (F0-Navigation). Only "AI Copilot" is real
// in this test client; the rest exist purely so the chrome reads like the real product.
const NAV_LINKS = ['AI Copilot', 'Charts', 'Markets', 'Watchlist', 'Portfolio', 'News', 'Screener', 'Paper Trade']

export function TopNav() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4">
      <Logo />
      <div className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 py-1.5 text-sm text-[var(--text-muted)] md:flex">
        <span aria-hidden>🔍</span>
        Search
        <kbd className="ml-6 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px]">⌘K</kbd>
      </div>
      <nav className="hidden flex-1 items-center gap-5 text-sm text-[var(--text-secondary)] lg:flex">
        {NAV_LINKS.map((link) => (
          <span
            key={link}
            className={link === 'AI Copilot' ? 'font-semibold text-[var(--text-primary)]' : 'cursor-default'}
          >
            {link}
          </span>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <ThemeToggle />
        <button
          type="button"
          className="rounded-lg bg-gradient-to-r from-brand-500 to-pink-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          Upgrade to Max
        </button>
      </div>
    </header>
  )
}
