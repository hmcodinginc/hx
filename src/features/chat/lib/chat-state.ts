import type { Message } from '@/types'

export type GenerationPhase = 'thinking' | 'streaming' | 'error'

export interface ActiveGeneration {
  conversationId: string
  phase: GenerationPhase
  streamContent: string
  errorMessage: string | null
}

/** Ignore stale fetch if generation counter moved. */
export function isStaleLoad(requestGen: number, currentGen: number): boolean {
  return requestGen !== currentGen
}

/**
 * While a conversation is generating, never replace local messages with a stale
 * fetch that has fewer persisted rows (assistant may not be committed yet).
 */
export function mergeMessagesAfterFetch(
  local: Message[],
  fetched: Message[],
  isGenerating: boolean,
): Message[] {
  if (!isGenerating) return fetched
  if (local.length === 0) return fetched

  const fetchedIds = new Set(fetched.map((m) => m.id))
  const localPersistedCount = local.filter((m) => fetchedIds.has(m.id)).length

  if (local.length > fetched.length && localPersistedCount === fetched.length) {
    return local
  }

  if (local.length >= fetched.length) {
    const allFetchedMatch = fetched.every((fm, i) => local[i]?.id === fm.id)
    if (allFetchedMatch && local.length > fetched.length) return local
  }

  return fetched
}

export function appendMessage(messages: Message[], message: Message): Message[] {
  return [...messages, message]
}

export function generationForConversation(
  generation: ActiveGeneration | null,
  conversationId: string | null,
): ActiveGeneration | null {
  if (!generation || !conversationId) return null
  return generation.conversationId === conversationId ? generation : null
}

export function isConversationGenerating(
  generation: ActiveGeneration | null,
  conversationId: string,
): boolean {
  return (
    generation?.conversationId === conversationId &&
    (generation.phase === 'thinking' || generation.phase === 'streaming')
  )
}

export function formatChatError(err: unknown, ollamaStatus: string): string {
  if (err instanceof Error) {
    if (err.name === 'AbortError' || err.message.includes('abort')) {
      return 'Generation timed out. Ollama took too long to respond.'
    }
    if (err.message.includes('Ollama chat failed')) {
      return `Ollama error: ${err.message}`
    }
    if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
      return 'Network error — could not reach Ollama. Check that it is running.'
    }
    return err.message
  }
  if (ollamaStatus === 'disconnected') {
    return 'Ollama is not connected. Open Settings and verify the connection.'
  }
  if (ollamaStatus === 'wrong_model') {
    return 'Configured model is not available in Ollama.'
  }
  return 'Something went wrong while generating a response.'
}
