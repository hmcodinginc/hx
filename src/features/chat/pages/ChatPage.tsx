import { useState, type FormEvent } from 'react'
import { Loader2, Plus, Send } from 'lucide-react'
import { TopBar } from '@/app/layout/TopBar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { LoadingBlock } from '@/components/ui/loading'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useChat } from '@/features/chat/hooks/useChat'
import { SHOW_CHAT_DEBUG } from '@/features/chat/config'
import { ContextDebugPanel } from '@/features/chat/components/ContextDebugPanel'
import { AssistantGenerationBubble } from '@/features/chat/components/AssistantGenerationBubble'

export function ChatPage() {
  const [input, setInput] = useState('')
  const {
    conversations,
    activeId,
    selectConversation,
    messages,
    generation,
    generatingConversationId,
    isGenerating,
    loadingConversations,
    loadingMessages,
    bannerError,
    lastContext,
    canSend,
    status,
    newConversation,
    sendMessage,
  } = useChat()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || !canSend) return
    setInput('')
    await sendMessage(text)
  }

  const showEmptyState = messages.length === 0 && !generation && !loadingMessages

  return (
    <>
      <TopBar title="Chat" description="Local AI with memory-aware context" />
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-surface/20">
          <div className="border-b border-border p-3">
            <Button variant="secondary" size="sm" className="w-full" onClick={newConversation}>
              <Plus className="h-4 w-4" />
              New chat
            </Button>
          </div>
          <div className="flex-1 overflow-auto p-2">
            {loadingConversations ? (
              <p className="flex items-center gap-2 p-2 text-xs text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading conversations…
              </p>
            ) : conversations.length === 0 ? (
              <p className="p-2 text-xs text-muted">No conversations yet</p>
            ) : (
              <ul className="space-y-1">
                {conversations.map((c) => {
                  const isActive = activeId === c.id
                  const isLoading = loadingMessages && isActive
                  const isGeneratingHere = generatingConversationId === c.id

                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => selectConversation(c.id)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-xs transition-colors',
                          isActive
                            ? 'bg-accent-muted text-foreground'
                            : 'text-muted hover:bg-surface-hover hover:text-foreground',
                        )}
                      >
                        <span className="truncate">{c.title ?? 'Untitled chat'}</span>
                        {isLoading && (
                          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-muted" />
                        )}
                        {!isLoading && isGeneratingHere && (
                          <span className="shrink-0 text-[10px] text-accent">Generating…</span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col">
          {status !== 'connected' && (
            <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">
              Ollama is {status}. Open Settings and ensure Ollama is running locally.
            </div>
          )}

          {bannerError && (
            <div className="border-b border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
              {bannerError}
            </div>
          )}

          <div className="flex-1 overflow-auto p-6">
            {loadingMessages && messages.length === 0 ? (
              <LoadingBlock label="Loading messages…" />
            ) : showEmptyState ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-muted">
                <p className="text-sm">Start a conversation with HX</p>
                <p className="mt-1 max-w-sm text-xs">
                  Your founder context is applied automatically to every message.
                </p>
              </div>
            ) : (
              <ul className="mx-auto max-w-2xl space-y-4">
                {loadingMessages && messages.length > 0 && (
                  <li className="flex items-center gap-2 text-xs text-muted">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Syncing messages…
                  </li>
                )}
                {messages.map((m) => (
                  <li
                    key={m.id}
                    className={cn(
                      'rounded-lg px-4 py-3 text-sm',
                      m.role === 'user'
                        ? 'ml-8 bg-accent-muted text-foreground'
                        : 'mr-8 border border-border bg-surface/40 text-foreground',
                    )}
                  >
                    <Badge variant="secondary" className="mb-2">
                      {m.role}
                    </Badge>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </li>
                ))}
                {generation && (
                  <AssistantGenerationBubble
                    phase={generation.phase}
                    streamContent={generation.streamContent}
                    errorMessage={generation.errorMessage}
                  />
                )}
              </ul>
            )}
          </div>

          {SHOW_CHAT_DEBUG && <ContextDebugPanel bundle={lastContext} />}

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-border bg-surface/20 p-4"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isGenerating
                  ? 'HX is responding…'
                  : canSend
                    ? 'Message HX…'
                    : 'Connect Ollama to chat'
              }
              disabled={!canSend}
              rows={2}
              className="min-h-[52px] resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
            />
            <Button
              type="submit"
              disabled={!canSend || !input.trim()}
              className="shrink-0"
              aria-busy={isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </>
  )
}
