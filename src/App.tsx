import { useEffect, useRef } from 'react'
import { Composer } from './components/Composer'
import { EmptyState } from './components/EmptyState'
import { Sidebar } from './components/Sidebar'
import { TopNav } from './components/TopNav'
import { TurnView } from './components/TurnView'
import { groupMessages } from './lib/groupMessages'
import { useChat } from './lib/useChat'

export default function App() {
  const chat = useChat()
  const turns = groupMessages(chat.messages)
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [turns.length, chat.liveTurn?.text, chat.liveTurn?.toolCalls.length])

  const isEmpty = turns.length === 0 && !chat.liveTurn

  return (
    <div className="flex h-screen flex-col">
      <TopNav />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          conversations={chat.conversations}
          activeId={chat.activeId}
          onSelect={chat.selectConversation}
          onNewChat={chat.newChat}
          loading={chat.conversationsLoading}
        />

        <main className="flex min-w-0 flex-1 flex-col">
          {chat.loadError && (
            <p className="mx-4 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
              {chat.loadError}
            </p>
          )}

          {isEmpty ? (
            <EmptyState onPick={chat.send} />
          ) : (
            <div ref={logRef} className="flex-1 overflow-y-auto px-4 py-6">
              <div className="mx-auto max-w-3xl">
                {turns.map((t, i) => (
                  <TurnView
                    key={i}
                    question={t.user.content}
                    toolCalls={t.toolCalls}
                    answer={t.answer}
                  />
                ))}
                {chat.liveTurn && (
                  <TurnView
                    question={chat.liveTurn.userText}
                    toolCalls={chat.liveTurn.toolCalls}
                    answer={chat.liveTurn.text}
                    errorMessage={chat.liveTurn.errorMessage}
                    streaming
                  />
                )}
              </div>
            </div>
          )}

          <Composer
            models={chat.models}
            model={chat.model}
            onModelChange={chat.setModel}
            busy={chat.busy}
            onSend={chat.send}
            onStop={chat.stop}
          />
        </main>
      </div>
    </div>
  )
}
