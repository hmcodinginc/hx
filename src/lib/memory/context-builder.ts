import type { ChatContextBundle, ConversationRole } from '@/types'
import { fetchPinnedOperatingContext, fetchFounderContextBundle } from '@/lib/supabase/founder-context'
import { getRecentMessages } from '@/lib/supabase/chat'
import { formatTier1SystemPrompt } from '@/lib/memory/prompts/system'
import { verifyMemoryInjection } from '@/lib/memory/memory-verification'

export interface BuildChatContextInput {
  workspaceId: string
  projectId?: string
  conversationId?: string
  userMessage: string
}

export async function buildChatContext(input: BuildChatContextInput): Promise<ChatContextBundle> {
  const tier1 = await fetchPinnedOperatingContext(input.workspaceId)

  const history = input.conversationId
    ? await getRecentMessages(input.conversationId)
    : []

  const historyMessages = history
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role as ConversationRole, content: m.content }))

  const systemPrompt = formatTier1SystemPrompt({
    profile: tier1.profile,
    pinnedPriorities: tier1.pinnedPriorities,
    pinnedConstraints: tier1.pinnedConstraints,
    pinnedPreferences: tier1.pinnedPreferences,
  })

  const memoryVerification = verifyMemoryInjection(systemPrompt, tier1, tier1.dbCounts)

  const ollamaMessages: Array<{ role: string; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...historyMessages.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: input.userMessage },
  ]

  const payloadText = ollamaMessages.map((m) => m.content).join('\n')

  return {
    systemPrompt,
    messages: [...historyMessages, { role: 'user' as const, content: input.userMessage }],
    ollamaMessages,
    metadata: {
      tokenEstimate: estimateTokens(payloadText),
      characterCount: payloadText.length,
      messageCount: ollamaMessages.length,
      memorySourcesIncluded: memoryVerification.memorySourcesIncluded,
      injectedMemories: memoryVerification.injectedMemories,
      pinnedCount:
        tier1.pinnedPriorities.length +
        tier1.pinnedConstraints.length +
        tier1.pinnedPreferences.length,
      tier2Enabled: false,
      assembledAt: new Date().toISOString(),
      dbCounts: memoryVerification.dbCounts,
      pinnedInDb: memoryVerification.pinnedInDb,
    },
    memoryVerification,
  }
}

export async function getFounderContext(workspaceId: string) {
  const bundle = await fetchFounderContextBundle(workspaceId)

  return {
    founder: {
      name: bundle.profile.founder_name,
      company: bundle.profile.company_name,
      mission: bundle.profile.mission ?? undefined,
    },
    priorities: bundle.priorities.map((p) => ({
      label: p.label,
      importance: p.importance,
      pinned: p.pinned,
    })),
    constraints: [
      ...bundle.constraints.map((c) => ({
        label: c.label,
        importance: c.importance,
        pinned: c.pinned,
      })),
      ...bundle.preferences.map((p) => ({
        label: p.label,
        importance: p.importance,
        pinned: p.pinned,
      })),
    ],
  }
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}
