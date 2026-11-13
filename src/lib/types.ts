// Types mirroring api/chat/openapi.yaml. Kept hand-written (no TS generator wired up yet)
// since this is a small test client, not a second consumer that needs a generated SDK.

export interface Model {
  id: string
  label: string
  default: boolean
}

export interface ConversationSummary {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export type Role = 'user' | 'assistant' | 'tool'

export interface ToolCall {
  id: string
  name: string
  arguments: string // JSON-encoded
}

export interface Message {
  role: Role
  content: string
  tool_calls?: ToolCall[]
  tool_call_id?: string
  created_at: string
}

export interface Conversation extends ConversationSummary {
  messages: Message[]
}

export interface ApiError {
  error: string
}

// --- SSE events from POST /v1/chat ---

export type ChatEvent =
  | { type: 'conversation'; id: string }
  | { type: 'step'; step: number }
  | { type: 'token'; text: string }
  | { type: 'tool_call'; id: string; name: string; arguments: string }
  | { type: 'tool_result'; id: string; name: string; content: unknown; error: boolean }
  | { type: 'usage'; step: number; prompt_tokens: number; completion_tokens: number }
  | { type: 'done' }
  | { type: 'error'; error: string }
