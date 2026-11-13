import { useRef, type KeyboardEvent } from 'react'
import type { Model } from '../lib/types'
import { ModelPicker } from './ModelPicker'

interface Props {
  models: Model[]
  model: string
  onModelChange: (id: string) => void
  busy: boolean
  onSend: (text: string) => void
  onStop: () => void
}

// The rounded input pill + model badge + orange send/stop button from the Figma composer
// ("Ask a follow-up" in F1-AI-Copilot, "Ask about any stock or market" on the home state).
export function Composer({ models, model, onModelChange, busy, onSend, onStop }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)

  function submit() {
    const text = ref.current?.value ?? ''
    if (!text.trim() || busy) return
    onSend(text)
    if (ref.current) ref.current.value = ''
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2 pl-4">
        <textarea
          ref={ref}
          rows={1}
          placeholder="Ask about any stock or market…"
          onKeyDown={onKeyDown}
          className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[15px] outline-none placeholder:text-[var(--text-muted)]"
        />
        <ModelPicker models={models} value={model} onChange={onModelChange} disabled={busy} />
        <button
          type="button"
          onClick={busy ? onStop : submit}
          aria-label={busy ? 'Stop' : 'Send'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-sm transition hover:bg-brand-600"
        >
          {busy ? <span className="h-3 w-3 rounded-[2px] bg-white" /> : <span aria-hidden>↑</span>}
        </button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-[var(--text-muted)]">
        AI Copilot can make mistakes. Educational, not investment advice.
      </p>
    </div>
  )
}
