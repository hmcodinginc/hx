import type { ChatContextBundle, FounderContextBundle } from '@/types'

export interface BuildChatContextInput {
  workspaceId: string
  projectId?: string
  conversationId?: string
  userMessage: string
}

/**
 * Assembles ranked memory context for Ollama chat requests.
 * Implementation deferred to Phase 3 — stub returns minimal system prompt.
 */
export async function buildChatContext(
  input: BuildChatContextInput,
): Promise<ChatContextBundle> {
  // TODO(Phase 3): fetch founder context, pinned memories, project scope, rank & trim
  void input

  return {
    systemPrompt: [
      'You are HX, a personal AI operating system.',
      'You assist the founder with projects, tasks, decisions, and knowledge.',
      'Always respect critical constraints and pinned memories.',
    ].join('\n'),
    messages: [],
    metadata: {
      includedProjects: [],
      includedDecisions: [],
      pinnedCount: 0,
      tokenEstimate: 0,
    },
  }
}

/**
 * Loads founder operating context — always injected into chat.
 * Implementation deferred to Phase 1.
 */
export async function getFounderContext(
  _workspaceId: string,
): Promise<FounderContextBundle> {
  return {
    founder: { name: 'Harmit', company: 'HM Coding' },
    priorities: [],
    constraints: [],
  }
}

/**
 * Rough token estimate for context budgeting.
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}
