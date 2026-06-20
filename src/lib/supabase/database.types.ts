/**
 * Supabase database types.
 * Regenerate with: npx supabase gen types typescript --local > src/lib/supabase/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          created_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          created_at?: string
        }
        Update: {
          display_name?: string | null
        }
        Relationships: []
      }
      workspaces: {
        Row: {
          id: string
          owner_id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name?: string
          created_at?: string
        }
        Update: {
          name?: string
        }
        Relationships: []
      }
      founder_context: {
        Row: {
          id: string
          workspace_id: string
          founder_name: string
          company_name: string
          company_description: string | null
          mission: string | null
          source: Database['public']['Enums']['memory_source']
          updated_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          founder_name?: string
          company_name?: string
          company_description?: string | null
          mission?: string | null
          source?: Database['public']['Enums']['memory_source']
          updated_at?: string
        }
        Update: {
          founder_name?: string
          company_name?: string
          company_description?: string | null
          mission?: string | null
          source?: Database['public']['Enums']['memory_source']
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          id: string
          workspace_id: string
          actor_id: string | null
          action: Database['public']['Enums']['activity_action']
          entity_kind: Database['public']['Enums']['entity_kind'] | null
          entity_id: string | null
          summary: string
          metadata: Json
          source: Database['public']['Enums']['memory_source']
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          actor_id?: string | null
          action: Database['public']['Enums']['activity_action']
          entity_kind?: Database['public']['Enums']['entity_kind'] | null
          entity_id?: string | null
          summary: string
          metadata?: Json
          source?: Database['public']['Enums']['memory_source']
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      // Additional tables typed at domain layer in src/types/entities.ts
      [key: string]: {
        Row: Record<string, unknown>
        Insert: Record<string, unknown>
        Update: Record<string, unknown>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      user_workspace_ids: { Args: Record<string, never>; Returns: string[] }
    }
    Enums: {
      memory_importance: 'critical' | 'high' | 'medium' | 'low'
      entity_status: 'active' | 'archived'
      task_status: 'todo' | 'in_progress' | 'done' | 'cancelled'
      task_priority: 'low' | 'medium' | 'high' | 'urgent'
      decision_status: 'active' | 'superseded'
      relationship_type:
        | 'owns'
        | 'belongs_to'
        | 'assigned_to'
        | 'worked_on'
        | 'affects'
        | 'has'
        | 'applies_to'
      entity_kind:
        | 'person'
        | 'organization'
        | 'project'
        | 'task'
        | 'decision'
        | 'goal'
        | 'knowledge_item'
        | 'constraint'
        | 'conversation'
      constraint_kind: 'constraint' | 'priority' | 'preference'
      conversation_role: 'user' | 'assistant' | 'system'
      memory_source: 'manual' | 'chat' | 'import' | 'system'
      activity_action: string
    }
    CompositeTypes: Record<string, never>
  }
}
