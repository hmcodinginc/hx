import { supabase } from './client'
import { logActivity } from './activity'
import type { MemorySource } from '@/types'

/**
 * Bootstrap workspace with seed data on first login.
 * Creates founder context, organization, default constraints, and Ollama settings.
 */
export async function bootstrapWorkspace(userId: string, displayName?: string | null) {
  const { data: existing } = await supabase
    .from('workspaces')
    .select('id')
    .eq('owner_id', userId)
    .maybeSingle()

  if (existing) return existing

  const { data: workspace, error: wsError } = await supabase
    .from('workspaces')
    .insert({ owner_id: userId, name: 'HM Coding' })
    .select('id')
    .single()

  if (wsError) throw wsError

  const workspaceId = workspace.id

  await supabase.from('founder_context').insert({
    workspace_id: workspaceId,
    founder_name: displayName ?? 'Harmit',
    company_name: 'HM Coding',
    source: 'system',
  })

  const { data: org } = await supabase
    .from('organizations')
    .insert({
      workspace_id: workspaceId,
      name: 'HM Coding',
      importance: 'critical',
      pinned: true,
      source: 'system',
    })
    .select('id')
    .single()

  const { data: person } = await supabase
    .from('people')
    .insert({
      workspace_id: workspaceId,
      name: displayName ?? 'Harmit',
      role: 'Founder',
      importance: 'high',
      source: 'system',
    })
    .select('id')
    .single()

  if (org && person) {
    await supabase.from('relationships').insert({
      workspace_id: workspaceId,
      from_kind: 'person',
      from_id: person.id,
      to_kind: 'organization',
      to_id: org.id,
      relationship_type: 'owns',
      source: 'system',
    })
  }

  await supabase.from('constraints').insert({
    workspace_id: workspaceId,
    kind: 'constraint',
    label: 'Avoid paid APIs',
    importance: 'critical',
    pinned: true,
    source: 'system',
  })

  await supabase.from('founder_priorities').insert({
    workspace_id: workspaceId,
    label: 'Build revenue-generating products',
    importance: 'critical',
    pinned: true,
    source: 'system',
    sort_order: 0,
  })

  await supabase.from('ollama_settings').insert({
    workspace_id: workspaceId,
    base_url: 'http://localhost:11434',
    model: 'qwen2.5',
  })

  await logActivity({
    workspaceId,
    actorId: userId,
    action: 'founder_context_updated',
    summary: 'Workspace initialized with seed data',
    source: 'system',
  })

  return workspace
}

export async function getWorkspaceForUser(userId: string) {
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle()

  if (error) throw error
  return data
}
