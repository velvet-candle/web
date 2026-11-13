import type { Model } from '../lib/types'

interface Props {
  models: Model[]
  value: string
  onChange: (id: string) => void
  disabled?: boolean
}

export function ModelPicker({ models, value, onChange, disabled }: Props) {
  if (models.length === 0) return null
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] outline-none disabled:opacity-50"
    >
      {models.map((m) => (
        <option key={m.id} value={m.id}>
          {m.label}
        </option>
      ))}
    </select>
  )
}
