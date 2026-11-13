import type { Message } from './types'
import type { ToolCallState } from './useChat'

export interface Turn {
  user: Message
  toolCalls: ToolCallState[]
  answer: string
}

/**
 * Regroups the flat message log (user, assistant with tool_calls, tool, assistant …) from
 * GET /v1/conversations/{id} into per-turn structures the UI renders the same way it renders
 * a live, still-streaming turn (see useChat's LiveTurn + ToolTimeline).
 */
export function groupMessages(messages: Message[]): Turn[] {
  const turns: Turn[] = []
  let current: Turn | null = null

  for (const m of messages) {
    if (m.role === 'user') {
      current = { user: m, toolCalls: [], answer: '' }
      turns.push(current)
      continue
    }
    if (!current) continue // malformed history; ignore rather than crash

    if (m.role === 'assistant') {
      if (m.tool_calls?.length) {
        current.toolCalls.push(...m.tool_calls.map((tc) => ({ ...tc, pending: false }) as ToolCallState))
      } else if (m.content) {
        current.answer = m.content
      }
      continue
    }
    if (m.role === 'tool') {
      const call = current.toolCalls.find((tc) => tc.id === m.tool_call_id)
      if (call) {
        call.result = m.content
        call.error = looksLikeToolError(m.content)
      }
    }
  }
  return turns
}

function looksLikeToolError(content: string): boolean {
  try {
    const parsed = JSON.parse(content) as unknown
    return !!parsed && typeof parsed === 'object' && Object.keys(parsed).length === 1 && 'error' in parsed
  } catch {
    return false
  }
}
