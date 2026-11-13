import type { ApiError, ChatEvent, Conversation, ConversationSummary, Model } from './types'

// Base URL of the chat service (api/chat/openapi.yaml). Configure per environment in .env* files.
const BASE_URL = import.meta.env.VITE_CHAT_API_URL ?? 'http://localhost:8082'

export class ApiRequestError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(BASE_URL + path)
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiError | null
    throw new ApiRequestError(body?.error ?? res.statusText, res.status)
  }
  return res.json() as Promise<T>
}

export function listModels(): Promise<{ models: Model[] }> {
  return getJSON('/v1/models')
}

export function listConversations(): Promise<{ conversations: ConversationSummary[] }> {
  return getJSON('/v1/conversations?limit=50')
}

export function getConversation(id: string): Promise<Conversation> {
  return getJSON(`/v1/conversations/${id}`)
}

export interface SendMessageInput {
  message: string
  conversationId?: string
  model?: string
  signal?: AbortSignal
}

/**
 * POST /v1/chat, parsed as Server-Sent Events. Yields one ChatEvent per
 * "event: <type>\ndata: <json>\n\n" block, in the order the server sends them.
 *
 * On a 400/404 (input error, no stream started) the body is plain JSON; this
 * surfaces as a single `error` event so callers only need one code path.
 */
export async function* sendMessage(input: SendMessageInput): AsyncGenerator<ChatEvent> {
  const res = await fetch(BASE_URL + '/v1/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: input.signal,
    body: JSON.stringify({
      message: input.message,
      conversation_id: input.conversationId || undefined,
      model: input.model || undefined,
    }),
  })

  const contentType = res.headers.get('content-type') ?? ''
  if (!contentType.includes('text/event-stream')) {
    const body = (await res.json().catch(() => null)) as ApiError | null
    yield { type: 'error', error: body?.error ?? res.statusText }
    return
  }
  if (!res.body) {
    yield { type: 'error', error: 'empty response body' }
    return
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += value
    let sep: number
    while ((sep = buf.indexOf('\n\n')) >= 0) {
      const raw = buf.slice(0, sep)
      buf = buf.slice(sep + 2)
      const event = parseEvent(raw)
      if (event) yield event
    }
  }
}

function parseEvent(raw: string): ChatEvent | null {
  const type = /^event: (.*)$/m.exec(raw)?.[1]
  const dataLine = /^data: (.*)$/m.exec(raw)?.[1]
  if (!type || dataLine === undefined) return null
  const data = JSON.parse(dataLine) as Record<string, unknown>
  return { type, ...data } as ChatEvent
}
