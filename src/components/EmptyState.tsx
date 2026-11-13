// Prompt suggestions mirrored from the Figma home state (F1-AI-Copilot "Ask about any
// stock or the market"), narrowed to what this chat service's tools actually support
// (daily candles + coverage) rather than the full product's fundamentals/technicals/news.
const SUGGESTIONS = [
  'AAPL tuần này thế nào?',
  'So sánh MSFT và NVDA trong 1 tháng gần nhất',
  'Bạn đang có dữ liệu những mã nào?',
]

export function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Ask about any stock or the market</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        AI Copilot answers with market prices tracked by top1logic's market service, and calls the tool it needs
        to look them up.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-secondary)] transition hover:border-brand-400 hover:text-brand-600"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
