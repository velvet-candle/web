import type { ConversationSummary } from '../lib/types'

// Decorative tool list from the Figma sidebar (F1-AI-Copilot); not wired up in this test client.
const TOOLS = ['Signals', 'Smart Money', 'Congress Trading', 'Strategy Lab', 'Screener', 'Heatmap']

interface Props {
  conversations: ConversationSummary[]
  activeId: string | null
  onSelect: (id: string) => void
  onNewChat: () => void
  loading: boolean
}

export function Sidebar({ conversations, activeId, onSelect, onNewChat, loading }: Props) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] max-lg:hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-semibold">AI Copilot</span>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--bg-sunken)] hover:text-[var(--text-primary)]"
        >
          <span aria-hidden>✎</span> New chat
        </button>
      </div>

      <div className="mt-1 flex-1 overflow-y-auto px-3 pb-3">
        <p className="px-2.5 pt-3 pb-1 text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase">History</p>
        {loading && <p className="px-2.5 py-2 text-sm text-[var(--text-muted)]">Loading…</p>}
        {!loading && conversations.length === 0 && (
          <p className="px-2.5 py-2 text-sm text-[var(--text-muted)]">No conversations yet.</p>
        )}
        <ul className="space-y-0.5">
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                title={c.title}
                className={`block w-full truncate rounded-lg px-2.5 py-2 text-left text-sm transition ${
                  c.id === activeId
                    ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-sunken)] hover:text-[var(--text-primary)]'
                }`}
              >
                {c.title || 'Untitled'}
              </button>
            </li>
          ))}
        </ul>

        <p className="px-2.5 pt-5 pb-1 text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase">Tools</p>
        <ul className="space-y-0.5">
          {TOOLS.map((t) => (
            <li key={t} className="cursor-default truncate rounded-lg px-2.5 py-2 text-sm text-[var(--text-muted)]">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
