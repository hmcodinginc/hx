import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatContextBundle, Conversation, Message } from '@/types'
import { useWorkspace } from '@/app/providers'
import { useOllama } from '@/app/providers'
import {
  createConversation,
  getMessages,
  insertMessage,
  listConversations,
  touchConversation,
} from '@/lib/supabase/chat'
import { buildChatContext } from '@/lib/memory/context-builder'
import { parseOllamaStream, streamChat } from '@/lib/ollama'
import {
  appendMessage,
  formatChatError,
  isConversationGenerating,
  isStaleLoad,
  mergeMessagesAfterFetch,
  type ActiveGeneration,
} from '@/features/chat/lib/chat-state'

const OLLAMA_STREAM_TIMEOUT_MS = 120_000

export function useChat() {
  const { workspace } = useWorkspace()
  const { baseUrl, model, status } = useOllama()

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messagesByConv, setMessagesByConv] = useState<Record<string, Message[]>>({})
  const [loadingConversations, setLoadingConversations] = useState(true)
  const [loadingConversationId, setLoadingConversationId] = useState<string | null>(null)
  const [generation, setGeneration] = useState<ActiveGeneration | null>(null)
  const [bannerError, setBannerError] = useState<string | null>(null)
  const [lastContext, setLastContext] = useState<ChatContextBundle | null>(null)

  const workspaceId = workspace?.id
  const activeIdRef = useRef<string | null>(null)
  const loadGenerationRef = useRef<Record<string, number>>({})
  const generationRef = useRef<ActiveGeneration | null>(null)

  activeIdRef.current = activeId
  generationRef.current = generation

  const messages = activeId ? (messagesByConv[activeId] ?? []) : []
  const isGenerating = generation !== null && generation.phase !== 'error'
  const canSend = status === 'connected' && !isGenerating && Boolean(workspaceId)
  const activeGeneration =
    generation && activeId && generation.conversationId === activeId ? generation : null

  const bumpLoadGeneration = useCallback((conversationId: string) => {
    loadGenerationRef.current[conversationId] =
      (loadGenerationRef.current[conversationId] ?? 0) + 1
    return loadGenerationRef.current[conversationId]
  }, [])

  const setConversationMessages = useCallback(
    (conversationId: string, updater: (prev: Message[]) => Message[]) => {
      setMessagesByConv((prev) => ({
        ...prev,
        [conversationId]: updater(prev[conversationId] ?? []),
      }))
    },
    [],
  )

  const loadMessagesForConversation = useCallback(async (conversationId: string) => {
    const requestGen = bumpLoadGeneration(conversationId)
    setLoadingConversationId(conversationId)

    try {
      const fetched = await getMessages(conversationId)
      if (isStaleLoad(requestGen, loadGenerationRef.current[conversationId] ?? 0)) return
      if (activeIdRef.current !== conversationId) return

      const isGeneratingHere = isConversationGenerating(
        generationRef.current,
        conversationId,
      )

      setMessagesByConv((prev) => ({
        ...prev,
        [conversationId]: mergeMessagesAfterFetch(
          prev[conversationId] ?? [],
          fetched,
          isGeneratingHere,
        ),
      }))
    } catch (err) {
      if (activeIdRef.current === conversationId) {
        setBannerError(err instanceof Error ? err.message : 'Failed to load messages')
      }
    } finally {
      if (
        !isStaleLoad(requestGen, loadGenerationRef.current[conversationId] ?? 0) &&
        activeIdRef.current === conversationId
      ) {
        setLoadingConversationId(null)
      }
    }
  }, [bumpLoadGeneration])

  const refreshConversationList = useCallback(async () => {
    if (!workspaceId) return
    const list = await listConversations(workspaceId)
    setConversations(list)
  }, [workspaceId])

  useEffect(() => {
    if (!workspaceId) return
    let cancelled = false

    ;(async () => {
      setLoadingConversations(true)
      try {
        const list = await listConversations(workspaceId)
        if (cancelled) return
        setConversations(list)
        if (list[0] && !activeIdRef.current) {
          setActiveId(list[0].id)
          await loadMessagesForConversation(list[0].id)
        }
      } catch (err) {
        if (!cancelled) {
          setBannerError(err instanceof Error ? err.message : 'Failed to load conversations')
        }
      } finally {
        if (!cancelled) setLoadingConversations(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [workspaceId, loadMessagesForConversation])

  const selectConversation = useCallback(
    (conversationId: string) => {
      if (conversationId === activeIdRef.current) return
      setBannerError(null)
      bumpLoadGeneration(conversationId)
      setActiveId(conversationId)
      void loadMessagesForConversation(conversationId)
    },
    [loadMessagesForConversation, bumpLoadGeneration],
  )

  const newConversation = useCallback(async () => {
    if (!workspaceId) return
    const conv = await createConversation(workspaceId)
    bumpLoadGeneration(conv.id)
    setConversations((prev) => [conv, ...prev])
    setMessagesByConv((prev) => ({ ...prev, [conv.id]: [] }))
    setBannerError(null)
    setGeneration(null)
    setActiveId(conv.id)
    setLastContext(null)
  }, [workspaceId, bumpLoadGeneration])

  const sendMessage = useCallback(
    async (content: string) => {
      if (!workspaceId || !canSend) return
      const trimmed = content.trim()
      if (!trimmed) return

      setBannerError(null)

      let conversationId = activeIdRef.current
      let isFirstMessageInConversation = false

      try {
        if (!conversationId) {
          const conv = await createConversation(workspaceId)
          conversationId = conv.id
          isFirstMessageInConversation = true
          bumpLoadGeneration(conversationId)
          setConversations((prev) => [conv, ...prev])
          setMessagesByConv((prev) => ({ ...prev, [conversationId!]: [] }))
          setActiveId(conversationId)
        } else {
          isFirstMessageInConversation = (messagesByConv[conversationId] ?? []).length === 0
        }

        setGeneration({
          conversationId,
          phase: 'thinking',
          streamContent: '',
          errorMessage: null,
        })

        const optimisticUserId = `pending-user-${Date.now()}`
        const optimisticUser: Message = {
          id: optimisticUserId,
          conversation_id: conversationId,
          role: 'user',
          content: trimmed,
          created_at: new Date().toISOString(),
        }
        setConversationMessages(conversationId, (prev) => appendMessage(prev, optimisticUser))

        const context = await buildChatContext({
          workspaceId,
          conversationId,
          userMessage: trimmed,
        })
        setLastContext(context)

        const userMsg = await insertMessage(conversationId, 'user', trimmed)
        setConversationMessages(conversationId, (prev) =>
          prev.map((m) => (m.id === optimisticUserId ? userMsg : m)),
        )

        const abortController = new AbortController()
        const timeoutId = window.setTimeout(() => abortController.abort(), OLLAMA_STREAM_TIMEOUT_MS)

        let full = ''
        try {
          const response = await streamChat(
            baseUrl,
            {
              model,
              messages: context.ollamaMessages,
              stream: true,
              options: { temperature: 0.7, num_ctx: 8192 },
            },
            abortController.signal,
          )

          setGeneration((prev) =>
            prev?.conversationId === conversationId
              ? { ...prev, phase: 'streaming' }
              : prev,
          )

          full = await parseOllamaStream(response, (_token, accumulated) => {
            setGeneration((prev) =>
              prev?.conversationId === conversationId
                ? { ...prev, phase: 'streaming', streamContent: accumulated }
                : prev,
            )
          })
        } finally {
          window.clearTimeout(timeoutId)
        }

        if (!full.trim()) {
          throw new Error('Ollama returned an empty response.')
        }

        const assistantMsg = await insertMessage(conversationId, 'assistant', full)
        setConversationMessages(conversationId, (prev) => appendMessage(prev, assistantMsg))
        setGeneration(null)

        const title = isFirstMessageInConversation
          ? trimmed.slice(0, 60) + (trimmed.length > 60 ? '…' : '')
          : undefined
        await touchConversation(conversationId, title)
        await refreshConversationList()
      } catch (err) {
        const message = formatChatError(err, status)
        setBannerError(message)
        if (conversationId) {
          setGeneration({
            conversationId,
            phase: 'error',
            streamContent: '',
            errorMessage: message,
          })
        }
      }
    },
    [
      workspaceId,
      canSend,
      baseUrl,
      model,
      status,
      messagesByConv,
      bumpLoadGeneration,
      setConversationMessages,
      refreshConversationList,
    ],
  )

  const generatingConversationId =
    generation && generation.phase !== 'error' ? generation.conversationId : null

  return {
    conversations,
    activeId,
    selectConversation,
    messages,
    generation: activeGeneration,
    generatingConversationId,
    isGenerating,
    loadingConversations,
    loadingMessages: loadingConversationId === activeId,
    bannerError,
    lastContext,
    canSend,
    status,
    newConversation,
    sendMessage,
  }
}
