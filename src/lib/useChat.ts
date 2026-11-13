import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiRequestError, getConversation, listConversations, listModels, sendMessage } from './api'
import type { ConversationSummary, Message, Model } from './types'

export interface ToolCallState {
  id: string
  name: string
  arguments: string
  result?: string
  error?: boolean
  pending: boolean
}

export interface LiveTurn {
  userText: string
  step: number
  toolCalls: ToolCallState[]
  text: string
  usage: { promptTokens: number; completionTokens: number }
  errorMessage?: string
}

export function useChat() {
  const [models, setModels] = useState<Model[]>([])
  const [model, setModel] = useState<string>('')
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [conversationsLoading, setConversationsLoading] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [liveTurn, setLiveTurn] = useState<LiveTurn | null>(null)
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const refreshConversations = useCallback(() => {
    listConversations()
      .then((r) => setConversations(r.conversations))
      .catch((e: unknown) => setLoadError(describeError(e)))
      .finally(() => setConversationsLoading(false))
  }, [])

  useEffect(() => {
    listModels()
      .then((r) => {
        setModels(r.models)
        setModel((cur) => cur || r.models.find((m) => m.default)?.id || r.models[0]?.id || '')
      })
      .catch((e: unknown) => setLoadError(describeError(e)))
    refreshConversations()
  }, [refreshConversations])

  const selectConversation = useCallback(async (id: string) => {
    setActiveId(id)
    setLiveTurn(null)
    try {
      const conv = await getConversation(id)
      setMessages(conv.messages)
    } catch (e) {
      setLoadError(describeError(e))
    }
  }, [])

  const newChat = useCallback(() => {
    setActiveId(null)
    setMessages([])
    setLiveTurn(null)
  }, [])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || busy) return

      setBusy(true)
      setLoadError(null)
      const turn: LiveTurn = {
        userText: trimmed,
        step: 0,
        toolCalls: [],
        text: '',
        usage: { promptTokens: 0, completionTokens: 0 },
      }
      setLiveTurn({ ...turn })

      const controller = new AbortController()
      abortRef.current = controller

      try {
        for await (const ev of sendMessage({
          message: trimmed,
          conversationId: activeId ?? undefined,
          model,
          signal: controller.signal,
        })) {
          switch (ev.type) {
            case 'conversation':
              setActiveId(ev.id)
              break
            case 'step':
              turn.step = ev.step
              break
            case 'token':
              turn.text += ev.text
              break
            case 'tool_call':
              turn.toolCalls = [...turn.toolCalls, { id: ev.id, name: ev.name, arguments: ev.arguments, pending: true }]
              turn.text = '' // a fresh answer will stream after this round of tool calls
              break
            case 'tool_result':
              turn.toolCalls = turn.toolCalls.map((tc) =>
                tc.id === ev.id ? { ...tc, pending: false, error: ev.error, result: JSON.stringify(ev.content) } : tc,
              )
              break
            case 'usage':
              turn.usage = {
                promptTokens: turn.usage.promptTokens + ev.prompt_tokens,
                completionTokens: turn.usage.completionTokens + ev.completion_tokens,
              }
              break
            case 'error':
              turn.errorMessage = ev.error
              break
            case 'done':
              break
          }
          setLiveTurn({ ...turn, toolCalls: [...turn.toolCalls] })
        }
      } catch (e) {
        if ((e as DOMException)?.name !== 'AbortError') {
          turn.errorMessage = describeError(e)
          setLiveTurn({ ...turn })
        }
      } finally {
        abortRef.current = null
        setBusy(false)
        setLiveTurn(null)
        refreshConversations()
      }
    },
    [activeId, busy, model, refreshConversations],
  )

  // After a turn finishes (success or error), reload the authoritative history from the server.
  useEffect(() => {
    if (!busy && liveTurn === null && activeId) {
      getConversation(activeId)
        .then((conv) => setMessages(conv.messages))
        .catch(() => undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, activeId])

  return {
    models,
    model,
    setModel,
    conversations,
    conversationsLoading,
    activeId,
    messages,
    liveTurn,
    busy,
    loadError,
    send,
    stop,
    selectConversation,
    newChat,
  }
}

function describeError(e: unknown): string {
  if (e instanceof ApiRequestError) return e.message
  if (e instanceof Error) return e.message
  return String(e)
}
