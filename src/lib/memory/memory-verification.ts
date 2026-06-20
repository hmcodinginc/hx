import type {
  FounderContext,
  FounderPriority,
  Constraint,
  MemoryDbCounts,
  MemoryVerification,
} from '@/types'

export interface Tier1OperatingContext {
  profile: FounderContext
  pinnedPriorities: FounderPriority[]
  pinnedConstraints: Constraint[]
  pinnedPreferences: Constraint[]
}

const MEMORY_SOURCES = [
  'founder_context',
  'founder_priorities',
  'constraints',
  'preferences',
] as const

export type MemorySourceId = (typeof MEMORY_SOURCES)[number]

function includesLabel(prompt: string, label: string): boolean {
  return prompt.toLowerCase().includes(label.trim().toLowerCase())
}

/**
 * Verify pinned Supabase memories were injected into the system prompt.
 * Does not rely on model output — inspects the prompt only.
 */
export function verifyMemoryInjection(
  systemPrompt: string,
  tier1: Tier1OperatingContext,
  dbCounts: MemoryDbCounts,
): MemoryVerification {
  const memorySourcesIncluded: string[] = []
  const injectedMemories: string[] = []
  const warnings: string[] = []

  const pinnedInDb = {
    priorities: tier1.pinnedPriorities.map((p) => p.label),
    constraints: tier1.pinnedConstraints.map((c) => c.label),
    preferences: tier1.pinnedPreferences.map((p) => p.label),
  }

  if (tier1.profile) {
    memorySourcesIncluded.push('founder_context')
    const profileLine = `${tier1.profile.founder_name} @ ${tier1.profile.company_name}`
    injectedMemories.push(profileLine)

    if (!includesLabel(systemPrompt, tier1.profile.founder_name)) {
      warnings.push(
        `founder_context: founder name "${tier1.profile.founder_name}" missing from system prompt`,
      )
    }
    if (!includesLabel(systemPrompt, tier1.profile.company_name)) {
      warnings.push(
        `founder_context: company "${tier1.profile.company_name}" missing from system prompt`,
      )
    }
  } else {
    warnings.push('founder_context: no profile row loaded from Supabase')
  }

  if (tier1.pinnedPriorities.length > 0) {
    memorySourcesIncluded.push('founder_priorities')
    for (const p of tier1.pinnedPriorities) {
      injectedMemories.push(p.label)
      if (!includesLabel(systemPrompt, p.label)) {
        warnings.push(
          `founder_priorities: pinned "${p.label}" exists in Supabase but was NOT injected into prompt`,
        )
      }
    }
  } else if (dbCounts.founder_priorities_pinned > 0) {
    warnings.push(
      `founder_priorities: DB reports ${dbCounts.founder_priorities_pinned} pinned row(s) but none were loaded`,
    )
  }

  if (tier1.pinnedConstraints.length > 0) {
    memorySourcesIncluded.push('constraints')
    for (const c of tier1.pinnedConstraints) {
      injectedMemories.push(c.label)
      if (!includesLabel(systemPrompt, c.label)) {
        warnings.push(
          `constraints: pinned "${c.label}" exists in Supabase but was NOT injected into prompt`,
        )
      }
    }
  } else if (dbCounts.constraints_pinned > 0) {
    warnings.push(
      `constraints: DB reports ${dbCounts.constraints_pinned} pinned row(s) but none were loaded`,
    )
  }

  if (tier1.pinnedPreferences.length > 0) {
    memorySourcesIncluded.push('preferences')
    for (const p of tier1.pinnedPreferences) {
      injectedMemories.push(p.label)
      if (!includesLabel(systemPrompt, p.label)) {
        warnings.push(
          `preferences: pinned "${p.label}" exists in Supabase but was NOT injected into prompt`,
        )
      }
    }
  } else if (dbCounts.preferences_pinned > 0) {
    warnings.push(
      `preferences: DB reports ${dbCounts.preferences_pinned} pinned row(s) but none were loaded`,
    )
  }

  return {
    memorySourcesIncluded,
    injectedMemories,
    warnings,
    dbCounts,
    pinnedInDb,
  }
}

export { MEMORY_SOURCES }
