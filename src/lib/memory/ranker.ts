import type { RankableMemory, RankOptions } from '@/types/memory'
import { IMPORTANCE_WEIGHTS, PIN_BOOST } from '@/types/memory'

const RECENCY_HALF_LIFE_DAYS = 30

function recencyScore(updatedAt: string): number {
  const ageMs = Date.now() - new Date(updatedAt).getTime()
  const ageDays = ageMs / (1000 * 60 * 60 * 24)
  return Math.exp(-ageDays / RECENCY_HALF_LIFE_DAYS)
}

function relevanceScore(label: string, query?: string): number {
  if (!query?.trim()) return 0.5
  const q = query.toLowerCase()
  const text = label.toLowerCase()
  if (text.includes(q)) return 1
  const words = q.split(/\s+/).filter(Boolean)
  const hits = words.filter((w) => text.includes(w)).length
  return words.length > 0 ? hits / words.length : 0
}

/**
 * Rank memories by: pinned > importance > relevance > recency.
 * Pinned memories always receive ranking priority.
 */
export function rankMemories(
  items: RankableMemory[],
  options: RankOptions = {},
): RankableMemory[] {
  const { query, maxItems = 50 } = options

  const scored = items.map((item) => {
    const importance = IMPORTANCE_WEIGHTS[item.importance]
    const recency = recencyScore(item.updated_at)
    const relevance = relevanceScore(item.label, query)
    const pinMultiplier = item.pinned ? PIN_BOOST : 1

    const score = pinMultiplier * (importance * 2 + relevance * 1.5 + recency)

    return { ...item, relevanceScore: score }
  })

  scored.sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0))

  return scored.slice(0, maxItems)
}

/**
 * Partition pinned memories — always included in context bundle first.
 */
export function partitionPinned<T extends { pinned: boolean }>(items: T[]) {
  return {
    pinned: items.filter((i) => i.pinned),
    unpinned: items.filter((i) => !i.pinned),
  }
}
