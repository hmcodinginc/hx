import { describe, expect, it } from 'vitest'
import {
  appendMessage,
  formatChatError,
  generationForConversation,
  isConversationGenerating,
  isStaleLoad,
  mergeMessagesAfterFetch,
} from './chat-state'
import type { Message } from '@/types'

function msg(id: string, role: 'user' | 'assistant', content: string): Message {
  return {
    id,
    conversation_id: 'conv-1',
    role,
    content,
    created_at: '2026-01-01T00:00:00Z',
  }
}

describe('isStaleLoad', () => {
  it('returns true when generations differ', () => {
    expect(isStaleLoad(1, 2)).toBe(true)
  })

  it('returns false when generations match', () => {
    expect(isStaleLoad(3, 3)).toBe(false)
  })
})

describe('mergeMessagesAfterFetch', () => {
  it('uses fetched messages when not generating', () => {
    const fetched = [msg('1', 'user', 'hi'), msg('2', 'assistant', 'hello')]
    const local = [msg('1', 'user', 'hi')]
    expect(mergeMessagesAfterFetch(local, fetched, false)).toEqual(fetched)
  })

  it('keeps local when generating and local has unsaved assistant append', () => {
    const fetched = [msg('1', 'user', 'hi')]
    const local = [msg('1', 'user', 'hi'), msg('2', 'assistant', 'hello')]
    expect(mergeMessagesAfterFetch(local, fetched, true)).toEqual(local)
  })

  it('keeps local when generating with extra user message not yet in stale fetch', () => {
    const fetched = [msg('1', 'user', 'hi'), msg('2', 'assistant', 'hey')]
    const local = [
      msg('1', 'user', 'hi'),
      msg('2', 'assistant', 'hey'),
      msg('3', 'user', 'follow up'),
    ]
    expect(mergeMessagesAfterFetch(local, fetched, true)).toEqual(local)
  })

  it('accepts fetched when generating but local is empty', () => {
    const fetched = [msg('1', 'user', 'hi')]
    expect(mergeMessagesAfterFetch([], fetched, true)).toEqual(fetched)
  })
})

describe('appendMessage', () => {
  it('appends without mutating', () => {
    const base = [msg('1', 'user', 'a')]
    const next = appendMessage(base, msg('2', 'assistant', 'b'))
    expect(base).toHaveLength(1)
    expect(next).toHaveLength(2)
  })
})

describe('generationForConversation', () => {
  const gen = {
    conversationId: 'a',
    phase: 'thinking' as const,
    streamContent: '',
    errorMessage: null,
  }

  it('returns generation when ids match', () => {
    expect(generationForConversation(gen, 'a')).toEqual(gen)
  })

  it('returns null for other conversations', () => {
    expect(generationForConversation(gen, 'b')).toBeNull()
  })
})

describe('isConversationGenerating', () => {
  it('is true during thinking on same conversation', () => {
    expect(
      isConversationGenerating(
        { conversationId: 'a', phase: 'thinking', streamContent: '', errorMessage: null },
        'a',
      ),
    ).toBe(true)
  })

  it('is false for error phase', () => {
    expect(
      isConversationGenerating(
        {
          conversationId: 'a',
          phase: 'error',
          streamContent: '',
          errorMessage: 'fail',
        },
        'a',
      ),
    ).toBe(false)
  })
})

describe('formatChatError', () => {
  it('maps abort to timeout message', () => {
    const err = new DOMException('Aborted', 'AbortError')
    expect(formatChatError(err, 'connected')).toContain('timed out')
  })

  it('maps network fetch errors', () => {
    expect(formatChatError(new Error('Failed to fetch'), 'connected')).toContain('Network error')
  })

  it('uses ollama status when disconnected', () => {
    expect(formatChatError('unknown', 'disconnected')).toContain('not connected')
  })
})
