import type { EntityKind, RelationshipType, MemorySource } from '@/types'

export interface EntityRef {
  kind: EntityKind
  id: string
}

export interface CreateRelationshipInput {
  workspaceId: string
  from: EntityRef
  to: EntityRef
  type: RelationshipType
  source?: MemorySource
  metadata?: Record<string, unknown>
}

/**
 * Relationship query helpers — implementation deferred to Phase 2.
 */
export async function createRelationship(_input: CreateRelationshipInput) {
  throw new Error('Not implemented — Phase 2')
}

export async function listRelationshipsForEntity(_kind: EntityKind, _id: string) {
  throw new Error('Not implemented — Phase 2')
}

export async function deleteRelationship(_id: string) {
  throw new Error('Not implemented — Phase 2')
}
