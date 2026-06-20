export { supabase, isSupabaseConfigured } from './client'
export { bootstrapWorkspace, getWorkspaceForUser } from './bootstrap'
export { logActivity, listActivityLogs, listEntityActivity } from './activity'
export type { LogActivityInput } from './activity'
export {
  fetchFounderContextBundle,
  fetchPinnedOperatingContext,
  updateFounderProfile,
  createPriority,
  updatePriority,
  archivePriority,
  createConstraint,
  updateConstraint,
  archiveConstraint,
} from './founder-context'
export type {
  FounderContextBundle,
  UpdateFounderProfileInput,
  CreatePriorityInput,
  UpdatePriorityInput,
  CreateConstraintInput,
  UpdateConstraintInput,
  PinnedOperatingContextResult,
} from './founder-context'
export {
  listConversations,
  createConversation,
  getMessages,
  getRecentMessages,
  insertMessage,
  touchConversation,
} from './chat'
