import { useState } from 'react'
import type { ToolCallState } from '../lib/useChat'

// Friendly labels for this app's tools (internal/tools in the chat service). Falls back to
// the raw tool name for anything not listed, so new tools still render.
const TOOL_LABELS: Record<string, string> = {
  get_candles: 'Reading daily candles',
  list_series: 'Checking data coverage',
}

function label(name: string): string {
  return TOOL_LABELS[name] ?? name
}

function summarizeArgs(raw: string): string | null {
  try {
    const args = JSON.parse(raw) as Record<string, unknown>
    const parts = Object.entries(args)
      .filter(([, v]) => v !== '' && v !== undefined && !(Array.isArray(v) && v.length === 0))
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
    return parts.length ? parts.join(' · ') : null
  } catch {
    return null
  }
}

// The step-by-step "Read index quotes ✓ / Ranked 11 S&P 500 sectors ✓ / Counting news stories ○"
// checklist from the Figma AI Copilot "while it works" state (figma-shots/F1-AI-Copilot).
export function ToolTimeline({ calls }: { calls: ToolCallState[] }) {
  if (calls.length === 0) return null
  return (
    <div className="mb-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)]">
      <ul className="divide-y divide-[var(--border-subtle)]">
        {calls.map((c) => (
          <ToolRow key={c.id} call={c} />
        ))}
      </ul>
    </div>
  )
}

function ToolRow({ call }: { call: ToolCallState }) {
  const [open, setOpen] = useState(false)
  const argSummary = summarizeArgs(call.arguments)

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={call.pending}
        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm disabled:cursor-default"
      >
        <StatusIcon call={call} />
        <span className="flex-1 truncate">
          <span className={call.error ? 'text-[var(--color-down,#dc2626)]' : 'text-[var(--text-primary)]'}>
            {label(call.name)}
          </span>
          {argSummary && <span className="text-[var(--text-muted)]"> · {argSummary}</span>}
        </span>
        {!call.pending && <span className="text-xs text-[var(--text-muted)]">{open ? '▲' : '▼'}</span>}
      </button>
      {open && call.result && (
        <pre className="max-h-48 overflow-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          {formatJSON(call.result)}
        </pre>
      )}
    </li>
  )
}

function StatusIcon({ call }: { call: ToolCallState }) {
  if (call.pending) {
    return (
      <span
        aria-hidden
        className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-brand-300 border-t-brand-600"
      />
    )
  }
  if (call.error) {
    return <span className="shrink-0 text-[var(--color-down,#dc2626)]">✕</span>
  }
  return <span className="shrink-0 text-[var(--color-up,#16a34a)]">✓</span>
}

function formatJSON(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return raw
  }
}
