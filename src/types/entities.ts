// Domain enums — mirror Supabase schema

export type MemoryImportance = 'critical' | 'high' | 'medium' | 'low'

export type EntityStatus = 'active' | 'archived'

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled'

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export type DecisionStatus = 'active' | 'superseded'

export type RelationshipType =
  | 'owns'
  | 'belongs_to'
  | 'assigned_to'
  | 'worked_on'
  | 'affects'
  | 'has'
  | 'applies_to'

export type EntityKind =
  | 'person'
  | 'organization'
  | 'project'
  | 'task'
  | 'decision'
  | 'goal'
  | 'knowledge_item'
  | 'constraint'
  | 'conversation'

export type ConstraintKind = 'constraint' | 'priority' | 'preference'

export type ConversationRole = 'user' | 'assistant' | 'system'

/** Where a memory record originated */
export type MemorySource = 'manual' | 'chat' | 'import' | 'system'

export type ActivityAction =
  | 'project_created'
  | 'project_updated'
  | 'project_archived'
  | 'task_created'
  | 'task_updated'
  | 'task_completed'
  | 'task_archived'
  | 'decision_created'
  | 'decision_updated'
  | 'decision_superseded'
  | 'person_created'
  | 'person_updated'
  | 'relationship_created'
  | 'relationship_deleted'
  | 'person_assigned'
  | 'person_worked_on'
  | 'knowledge_created'
  | 'knowledge_updated'
  | 'constraint_created'
  | 'constraint_updated'
  | 'goal_created'
  | 'goal_updated'
  | 'founder_context_updated'
  | 'organization_created'
  | 'organization_updated'

/** Base fields shared by major memory records */
export interface MemoryRecordBase {
  id: string
  workspace_id: string
  importance: MemoryImportance
  source: MemorySource
  created_at: string
  updated_at: string
}

/** Records that support pinning for ranking priority */
export interface PinnableMemory {
  pinned: boolean
}

export interface Profile {
  id: string
  display_name: string | null
  created_at: string
}

export interface Workspace {
  id: string
  owner_id: string
  name: string
  created_at: string
}

export interface FounderContext {
  id: string
  workspace_id: string
  founder_name: string
  company_name: string
  company_description: string | null
  mission: string | null
  source: MemorySource
  updated_at: string
}

export interface FounderPriority extends PinnableMemory {
  id: string
  workspace_id: string
  label: string
  importance: MemoryImportance
  source: MemorySource
  sort_order: number
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface Organization extends PinnableMemory {
  id: string
  workspace_id: string
  name: string
  description: string | null
  importance: MemoryImportance
  source: MemorySource
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface Person {
  id: string
  workspace_id: string
  name: string
  role: string | null
  skills: string[]
  notes: string | null
  importance: MemoryImportance
  source: MemorySource
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface Project extends PinnableMemory {
  id: string
  workspace_id: string
  organization_id: string | null
  name: string
  description: string | null
  importance: MemoryImportance
  source: MemorySource
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface Goal {
  id: string
  workspace_id: string
  project_id: string
  title: string
  description: string | null
  importance: MemoryImportance
  source: MemorySource
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  workspace_id: string
  project_id: string | null
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  importance: MemoryImportance
  source: MemorySource
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface Decision extends PinnableMemory {
  id: string
  workspace_id: string
  statement: string
  rationale: string | null
  status: DecisionStatus
  importance: MemoryImportance
  source: MemorySource
  superseded_by_id: string | null
  source_conversation_id: string | null
  created_at: string
  updated_at: string
}

export interface Constraint extends PinnableMemory {
  id: string
  workspace_id: string
  kind: ConstraintKind
  label: string
  description: string | null
  importance: MemoryImportance
  source: MemorySource
  project_id: string | null
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface KnowledgeItem extends PinnableMemory {
  id: string
  workspace_id: string
  title: string
  content: string
  importance: MemoryImportance
  source: MemorySource
  project_id: string | null
  person_id: string | null
  tags: string[]
  status: EntityStatus
  created_at: string
  updated_at: string
}

export interface Relationship {
  id: string
  workspace_id: string
  from_kind: EntityKind
  from_id: string
  to_kind: EntityKind
  to_id: string
  relationship_type: RelationshipType
  source: MemorySource
  metadata: Record<string, unknown>
  created_at: string
}

export interface Conversation {
  id: string
  workspace_id: string
  title: string | null
  project_id: string | null
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: ConversationRole
  content: string
  created_at: string
}

export interface OllamaSettings {
  id: string
  workspace_id: string
  base_url: string
  model: string
  updated_at: string
}

export interface ActivityLog {
  id: string
  workspace_id: string
  actor_id: string | null
  action: ActivityAction
  entity_kind: EntityKind | null
  entity_id: string | null
  summary: string
  metadata: Record<string, unknown>
  source: MemorySource
  created_at: string
}

export interface FounderContextBundle {
  founder: {
    name: string
    company: string
    mission?: string
  }
  priorities: Array<{ label: string; importance: MemoryImportance; pinned: boolean }>
  constraints: Array<{ label: string; importance: MemoryImportance; pinned: boolean }>
}

export interface MemoryDbCounts {
  founder_priorities_total: number
  founder_priorities_pinned: number
  constraints_pinned: number
  preferences_pinned: number
}

export interface MemoryVerification {
  memorySourcesIncluded: string[]
  injectedMemories: string[]
  warnings: string[]
  dbCounts: MemoryDbCounts
  pinnedInDb: {
    priorities: string[]
    constraints: string[]
    preferences: string[]
  }
}

export interface ChatContextBundle {
  systemPrompt: string
  messages: Array<{ role: ConversationRole; content: string }>
  ollamaMessages: Array<{ role: string; content: string }>
  metadata: {
    tokenEstimate: number
    characterCount: number
    messageCount: number
    memorySourcesIncluded: string[]
    injectedMemories: string[]
    pinnedCount: number
    tier2Enabled: boolean
    assembledAt: string
    dbCounts: MemoryDbCounts
    pinnedInDb: MemoryVerification['pinnedInDb']
  }
  memoryVerification: MemoryVerification
}

export interface OllamaChatRequest {
  model: string
  messages: Array<{ role: string; content: string }>
  stream: true
  options?: {
    temperature?: number
    num_ctx?: number
  }
}

export type OllamaConnectionStatus = 'connected' | 'disconnected' | 'wrong_model' | 'checking'
