import type { Tier1OperatingContext } from '@/lib/memory/memory-verification'

export function formatTier1SystemPrompt(tier1: Tier1OperatingContext): string {
  const { profile, pinnedPriorities, pinnedConstraints, pinnedPreferences } = tier1

  const sections: string[] = [
    `[HX Identity]`,
    `You are HX, the personal AI operating system for ${profile.founder_name} at ${profile.company_name}.`,
    `You must use the founder's stored operating context when answering.`,
    ``,
    `[Founder Context]`,
    `Founder: ${profile.founder_name}`,
    `Company: ${profile.company_name}`,
  ]

  if (profile.company_description?.trim()) {
    sections.push(`Description: ${profile.company_description.trim()}`)
  }
  if (profile.mission?.trim()) {
    sections.push(`Mission: ${profile.mission.trim()}`)
  }

  if (pinnedPriorities.length > 0) {
    sections.push(``, `[Pinned Priorities — MUST RESPECT]`)
    for (const p of pinnedPriorities) {
      sections.push(`- ${p.label} (${p.importance})`)
    }
  }

  if (pinnedConstraints.length > 0) {
    sections.push(``, `[Pinned Constraints — MUST NOT VIOLATE]`)
    for (const c of pinnedConstraints) {
      sections.push(`- ${c.label} (${c.importance})`)
    }
  }

  if (pinnedPreferences.length > 0) {
    sections.push(``, `[Pinned Preferences]`)
    for (const p of pinnedPreferences) {
      sections.push(`- ${p.label} (${p.importance})`)
    }
  }

  sections.push(
    ``,
    `[Instructions]`,
    `When the user's request conflicts with a pinned constraint or priority, you MUST name the specific constraint or priority by its exact label and explain the tradeoff.`,
    `Do not recommend actions that violate pinned constraints.`,
  )

  return sections.join('\n')
}

/** Tier 2 stub — projects, people, knowledge, decisions (disabled for MVP) */
export function formatTier2SystemPrompt(_tier2: Record<string, never>): string {
  return ''
}
