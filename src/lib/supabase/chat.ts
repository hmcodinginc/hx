import { supabase } from './client'
import type { Conversation, ConversationRole, Message } from '@/types'

const HISTORY_LIMIT = 20

function mapConversation(row: Record<string, unknown>): Conversation {
  return row as unknown as Conversation
}

function mapMessage(row: Record<string, unknown>): Message {
  return row as unknown as Message
}

export async function listConversations(workspaceId: string) {
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapConversation)
}

export async function createConversation(workspaceId: string, title?: string | null) {
  const { data, error } = await supabase
    .from('conversations')
    .insert({ workspace_id: workspaceId, title: title ?? null })
    .select('*')
    .single()

  if (error) throw error
  return mapConversation(data)
}

export async function getMessages(conversationId: string) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []).map(mapMessage)
}

export async function getRecentMessages(conversationId: string, limit = HISTORY_LIMIT) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data ?? []).map(mapMessage).reverse()
}

export async function insertMessage(
  conversationId: string,
  role: ConversationRole,
  content: string,
) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, role, content })
    .select('*')
    .single()

  if (error) throw error
  return mapMessage(data)
}

export async function touchConversation(conversationId: string, title?: string | null) {
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (title !== undefined) payload.title = title

  const { error } = await supabase.from('conversations').update(payload).eq('id', conversationId)
  if (error) throw error
}
