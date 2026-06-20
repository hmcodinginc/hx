import { supabase } from './client'
import { logActivity } from './activity'
import type {
  Constraint,
  ConstraintKind,
  FounderContext,
  FounderPriority,
  MemoryImportance,
} from '@/types'

export interface FounderContextBundle {
  profile: FounderContext
  priorities: FounderPriority[]
  constraints: Constraint[]
  preferences: Constraint[]
}

export interface PinnedOperatingContextResult {
  profile: FounderContext
  pinnedPriorities: FounderPriority[]
  pinnedConstraints: Constraint[]
  pinnedPreferences: Constraint[]
  dbCounts: {
    founder_priorities_total: number
    founder_priorities_pinned: number
    constraints_pinned: number
    preferences_pinned: number
  }
}

export interface UpdateFounderProfileInput {
  founder_name: string
  company_name: string
  company_description?: string | null
  mission?: string | null
}

export interface CreatePriorityInput {
  label: string
  importance?: MemoryImportance
  pinned?: boolean
  sort_order?: number
}

export interface UpdatePriorityInput {
  label?: string
  importance?: MemoryImportance
  pinned?: boolean
  sort_order?: number
}

export interface CreateConstraintInput {
  kind: ConstraintKind
  label: string
  description?: string | null
  importance?: MemoryImportance
  pinned?: boolean
}

export interface UpdateConstraintInput {
  label?: string
  description?: string | null
  importance?: MemoryImportance
  pinned?: boolean
}

function mapProfile(row: Record<string, unknown>): FounderContext {
  return row as unknown as FounderContext
}

function mapPriority(row: Record<string, unknown>): FounderPriority {
  return row as unknown as FounderPriority
}

function mapConstraint(row: Record<string, unknown>): Constraint {
  return row as unknown as Constraint
}

export async function fetchFounderContextBundle(
  workspaceId: string,
): Promise<FounderContextBundle> {
  const [profileRes, prioritiesRes, constraintsRes] = await Promise.all([
    supabase
      .from('founder_context')
      .select('*')
      .eq('workspace_id', workspaceId)
      .single(),
    supabase
      .from('founder_priorities')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('constraints')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .order('importance', { ascending: true })
      .order('created_at', { ascending: true }),
  ])

  if (profileRes.error) throw profileRes.error
  if (prioritiesRes.error) throw prioritiesRes.error
  if (constraintsRes.error) throw constraintsRes.error

  const allConstraints = (constraintsRes.data ?? []).map(mapConstraint)

  return {
    profile: mapProfile(profileRes.data),
    priorities: (prioritiesRes.data ?? []).map(mapPriority),
    constraints: allConstraints.filter((c) => c.kind === 'constraint'),
    preferences: allConstraints.filter((c) => c.kind === 'preference'),
  }
}

/**
 * Load Tier 1 operating context for chat — pinned items only.
 * Includes explicit row counts to verify reads hit real Supabase data.
 */
export async function fetchPinnedOperatingContext(
  workspaceId: string,
): Promise<PinnedOperatingContextResult> {
  const [
    profileRes,
    pinnedPrioritiesRes,
    pinnedConstraintsRes,
    pinnedPreferencesRes,
    prioritiesTotalCount,
    prioritiesPinnedCount,
    constraintsPinnedCount,
    preferencesPinnedCount,
  ] = await Promise.all([
    supabase
      .from('founder_context')
      .select('*')
      .eq('workspace_id', workspaceId)
      .single(),
    supabase
      .from('founder_priorities')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .eq('pinned', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('constraints')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .eq('pinned', true)
      .eq('kind', 'constraint')
      .order('created_at', { ascending: true }),
    supabase
      .from('constraints')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .eq('pinned', true)
      .eq('kind', 'preference')
      .order('created_at', { ascending: true }),
    supabase
      .from('founder_priorities')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId)
      .eq('status', 'active'),
    supabase
      .from('founder_priorities')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .eq('pinned', true),
    supabase
      .from('constraints')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .eq('pinned', true)
      .eq('kind', 'constraint'),
    supabase
      .from('constraints')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .eq('pinned', true)
      .eq('kind', 'preference'),
  ])

  if (profileRes.error) throw profileRes.error
  if (pinnedPrioritiesRes.error) throw pinnedPrioritiesRes.error
  if (pinnedConstraintsRes.error) throw pinnedConstraintsRes.error
  if (pinnedPreferencesRes.error) throw pinnedPreferencesRes.error

  return {
    profile: mapProfile(profileRes.data),
    pinnedPriorities: (pinnedPrioritiesRes.data ?? []).map(mapPriority),
    pinnedConstraints: (pinnedConstraintsRes.data ?? []).map(mapConstraint),
    pinnedPreferences: (pinnedPreferencesRes.data ?? []).map(mapConstraint),
    dbCounts: {
      founder_priorities_total: prioritiesTotalCount.count ?? 0,
      founder_priorities_pinned: prioritiesPinnedCount.count ?? 0,
      constraints_pinned: constraintsPinnedCount.count ?? 0,
      preferences_pinned: preferencesPinnedCount.count ?? 0,
    },
  }
}

export async function updateFounderProfile(
  workspaceId: string,
  profileId: string,
  input: UpdateFounderProfileInput,
  actorId?: string | null,
): Promise<FounderContext> {
  const { data, error } = await supabase
    .from('founder_context')
    .update({
      founder_name: input.founder_name.trim(),
      company_name: input.company_name.trim(),
      company_description: input.company_description?.trim() || null,
      mission: input.mission?.trim() || null,
      source: 'manual',
    })
    .eq('id', profileId)
    .eq('workspace_id', workspaceId)
    .select('*')
    .single()

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'founder_context_updated',
    summary: `Updated founder profile for ${input.founder_name.trim()}`,
    metadata: { fields: Object.keys(input) },
    source: 'manual',
  })

  return mapProfile(data)
}

export async function createPriority(
  workspaceId: string,
  input: CreatePriorityInput,
  actorId?: string | null,
): Promise<FounderPriority> {
  const { data, error } = await supabase
    .from('founder_priorities')
    .insert({
      workspace_id: workspaceId,
      label: input.label.trim(),
      importance: input.importance ?? 'critical',
      pinned: input.pinned ?? false,
      sort_order: input.sort_order ?? 0,
      source: 'manual',
    })
    .select('*')
    .single()

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'founder_context_updated',
    summary: `Added priority: ${input.label.trim()}`,
    metadata: { type: 'priority_created', priority_id: data.id },
    source: 'manual',
  })

  return mapPriority(data)
}

export async function updatePriority(
  workspaceId: string,
  priorityId: string,
  input: UpdatePriorityInput,
  actorId?: string | null,
): Promise<FounderPriority> {
  const payload: Record<string, unknown> = { source: 'manual' }
  if (input.label !== undefined) payload.label = input.label.trim()
  if (input.importance !== undefined) payload.importance = input.importance
  if (input.pinned !== undefined) payload.pinned = input.pinned
  if (input.sort_order !== undefined) payload.sort_order = input.sort_order

  const { data, error } = await supabase
    .from('founder_priorities')
    .update(payload)
    .eq('id', priorityId)
    .eq('workspace_id', workspaceId)
    .select('*')
    .single()

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'founder_context_updated',
    summary: `Updated priority: ${data.label}`,
    metadata: { type: 'priority_updated', priority_id: priorityId },
    source: 'manual',
  })

  return mapPriority(data)
}

export async function archivePriority(
  workspaceId: string,
  priorityId: string,
  label: string,
  actorId?: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('founder_priorities')
    .update({ status: 'archived', source: 'manual' })
    .eq('id', priorityId)
    .eq('workspace_id', workspaceId)

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'founder_context_updated',
    summary: `Archived priority: ${label}`,
    metadata: { type: 'priority_archived', priority_id: priorityId },
    source: 'manual',
  })
}

export async function createConstraint(
  workspaceId: string,
  input: CreateConstraintInput,
  actorId?: string | null,
): Promise<Constraint> {
  const { data, error } = await supabase
    .from('constraints')
    .insert({
      workspace_id: workspaceId,
      kind: input.kind,
      label: input.label.trim(),
      description: input.description?.trim() || null,
      importance: input.importance ?? (input.kind === 'constraint' ? 'critical' : 'high'),
      pinned: input.pinned ?? false,
      source: 'manual',
    })
    .select('*')
    .single()

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'constraint_created',
    entityKind: 'constraint',
    entityId: data.id,
    summary: `Added ${input.kind}: ${input.label.trim()}`,
    metadata: { kind: input.kind },
    source: 'manual',
  })

  return mapConstraint(data)
}

export async function updateConstraint(
  workspaceId: string,
  constraintId: string,
  input: UpdateConstraintInput,
  actorId?: string | null,
): Promise<Constraint> {
  const payload: Record<string, unknown> = { source: 'manual' }
  if (input.label !== undefined) payload.label = input.label.trim()
  if (input.description !== undefined) payload.description = input.description?.trim() || null
  if (input.importance !== undefined) payload.importance = input.importance
  if (input.pinned !== undefined) payload.pinned = input.pinned

  const { data, error } = await supabase
    .from('constraints')
    .update(payload)
    .eq('id', constraintId)
    .eq('workspace_id', workspaceId)
    .select('*')
    .single()

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'constraint_updated',
    entityKind: 'constraint',
    entityId: constraintId,
    summary: `Updated ${data.kind}: ${data.label}`,
    metadata: { kind: data.kind },
    source: 'manual',
  })

  return mapConstraint(data)
}

export async function archiveConstraint(
  workspaceId: string,
  constraintId: string,
  label: string,
  kind: ConstraintKind,
  actorId?: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('constraints')
    .update({ status: 'archived', source: 'manual' })
    .eq('id', constraintId)
    .eq('workspace_id', workspaceId)

  if (error) throw error

  await logActivity({
    workspaceId,
    actorId,
    action: 'constraint_updated',
    entityKind: 'constraint',
    entityId: constraintId,
    summary: `Archived ${kind}: ${label}`,
    metadata: { type: 'archived', kind },
    source: 'manual',
  })
}
