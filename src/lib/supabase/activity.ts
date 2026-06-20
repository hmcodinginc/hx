import { supabase } from './client'
import type { ActivityAction, EntityKind, MemorySource } from '@/types'

export interface LogActivityInput {
  workspaceId: string
  actorId?: string | null
  action: ActivityAction
  entityKind?: EntityKind | null
  entityId?: string | null
  summary: string
  metadata?: Record<string, unknown>
  source?: MemorySource
}

/**
 * Record an activity log entry for timeline views and historical reasoning.
 */
export async function logActivity(input: LogActivityInput) {
  const { error } = await supabase.from('activity_logs').insert({
    workspace_id: input.workspaceId,
    actor_id: input.actorId ?? null,
    action: input.action,
    entity_kind: input.entityKind ?? null,
    entity_id: input.entityId ?? null,
    summary: input.summary,
    metadata: input.metadata ?? {},
    source: input.source ?? 'system',
  })

  if (error) throw error
}

/**
 * Fetch recent activity for a workspace.
 */
export async function listActivityLogs(workspaceId: string, limit = 50) {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

/**
 * Fetch activity for a specific entity.
 */
export async function listEntityActivity(
  entityKind: EntityKind,
  entityId: string,
  limit = 20,
) {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('entity_kind', entityKind)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}
