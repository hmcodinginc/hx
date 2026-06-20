import type { MemoryImportance, MemorySource } from './entities'

/** Numeric weights for importance-based ranking */
export const IMPORTANCE_WEIGHTS: Record<MemoryImportance, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

/** Score multiplier applied to pinned memories — always rank first */
export const PIN_BOOST = 2

/** Human-readable labels for memory provenance */
export const SOURCE_LABELS: Record<MemorySource, string> = {
  manual: 'Added manually',
  chat: 'From conversation',
  import: 'Imported',
  system: 'System generated',
}

export const IMPORTANCE_LABELS: Record<MemoryImportance, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

/** Entity kinds that support pinning */
export const PINNABLE_ENTITY_KINDS = [
  'constraint',
  'decision',
  'knowledge_item',
  'project',
  'organization',
] as const

export interface RankableMemory {
  id: string
  label: string
  importance: MemoryImportance
  pinned: boolean
  source: MemorySource
  updated_at: string
  relevanceScore?: number
}

export interface RankOptions {
  query?: string
  projectId?: string
  maxItems?: number
}
