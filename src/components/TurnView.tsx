import type { ToolCallState } from '../lib/useChat'
import { ToolTimeline } from './ToolTimeline'

// One question + its answer, rendered the same way whether it's finished history (from
// GET /v1/conversations/{id}) or still streaming in (LiveTurn). Matches the Figma
// "AI Copilot · answering" layout: user bubble right-aligned, tool checklist, answer below.
export function TurnView({
  question,
  toolCalls,
  answer,
  errorMessage,
  streaming,
}: {
  question: string
  toolCalls: ToolCallState[]
  answer: string
  errorMessage?: string
  streaming?: boolean
}) {
  return (
    <div className="mb-8">
      <div className="mb-4 flex justify-end">
        <p className="max-w-[75%] rounded-2xl bg-[var(--bg-sunken)] px-4 py-2.5 text-[15px]">{question}</p>
      </div>

      <ToolTimeline calls={toolCalls} />

      {answer && (
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {answer}
          {streaming && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-brand-500" />}
        </p>
      )}

      {!answer && streaming && toolCalls.length === 0 && (
        <p className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-300 border-t-brand-600" />
          AI Copilot is thinking…
        </p>
      )}

      {errorMessage && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
