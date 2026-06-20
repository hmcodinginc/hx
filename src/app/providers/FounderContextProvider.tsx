import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Constraint, ConstraintKind, FounderContext, FounderPriority } from '@/types'
import {
  archiveConstraint,
  archivePriority,
  createConstraint,
  createPriority,
  fetchFounderContextBundle,
  updateConstraint,
  updateFounderProfile,
  updatePriority,
  type CreateConstraintInput,
  type CreatePriorityInput,
  type UpdateConstraintInput,
  type UpdateFounderProfileInput,
  type UpdatePriorityInput,
} from '@/lib/supabase'
import { useAuth } from './AuthProvider'
import { useWorkspace } from './WorkspaceProvider'

interface FounderContextState {
  profile: FounderContext | null
  priorities: FounderPriority[]
  constraints: Constraint[]
  preferences: Constraint[]
  loading: boolean
  saving: boolean
  error: string | null
  refresh: () => Promise<void>
  updateProfile: (input: UpdateFounderProfileInput) => Promise<void>
  addPriority: (input: CreatePriorityInput) => Promise<void>
  editPriority: (id: string, input: UpdatePriorityInput) => Promise<void>
  removePriority: (id: string, label: string) => Promise<void>
  addConstraint: (input: CreateConstraintInput) => Promise<void>
  editConstraint: (id: string, input: UpdateConstraintInput) => Promise<void>
  removeConstraint: (id: string, label: string, kind: ConstraintKind) => Promise<void>
}

const FounderContextContext = createContext<FounderContextState | null>(null)

export function FounderContextProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { workspace, loading: workspaceLoading } = useWorkspace()

  const [profile, setProfile] = useState<FounderContext | null>(null)
  const [priorities, setPriorities] = useState<FounderPriority[]>([])
  const [constraints, setConstraints] = useState<Constraint[]>([])
  const [preferences, setPreferences] = useState<Constraint[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applyBundle = useCallback(
    (bundle: Awaited<ReturnType<typeof fetchFounderContextBundle>>) => {
      setProfile(bundle.profile)
      setPriorities(bundle.priorities)
      setConstraints(bundle.constraints)
      setPreferences(bundle.preferences)
    },
    [],
  )

  const refresh = useCallback(async () => {
    if (!workspace) {
      setProfile(null)
      setPriorities([])
      setConstraints([])
      setPreferences([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const bundle = await fetchFounderContextBundle(workspace.id)
      applyBundle(bundle)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load founder context')
    } finally {
      setLoading(false)
    }
  }, [workspace, applyBundle])

  useEffect(() => {
    if (workspaceLoading) return
    refresh()
  }, [workspace?.id, workspaceLoading, refresh])

  const actorId = user?.id ?? null
  const workspaceId = workspace?.id

  const wrapSave = useCallback(
    async (fn: () => Promise<void>) => {
      if (!workspaceId) return
      setSaving(true)
      setError(null)
      try {
        await fn()
        await refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Save failed')
        throw err
      } finally {
        setSaving(false)
      }
    },
    [workspaceId, refresh],
  )

  const updateProfile = useCallback(
    async (input: UpdateFounderProfileInput) => {
      if (!workspaceId || !profile) return
      await wrapSave(async () => {
        await updateFounderProfile(workspaceId, profile.id, input, actorId)
      })
    },
    [workspaceId, profile, actorId, wrapSave],
  )

  const addPriority = useCallback(
    async (input: CreatePriorityInput) => {
      if (!workspaceId) return
      await wrapSave(async () => {
        await createPriority(workspaceId, input, actorId)
      })
    },
    [workspaceId, actorId, wrapSave],
  )

  const editPriority = useCallback(
    async (id: string, input: UpdatePriorityInput) => {
      if (!workspaceId) return
      await wrapSave(async () => {
        await updatePriority(workspaceId, id, input, actorId)
      })
    },
    [workspaceId, actorId, wrapSave],
  )

  const removePriority = useCallback(
    async (id: string, label: string) => {
      if (!workspaceId) return
      await wrapSave(async () => {
        await archivePriority(workspaceId, id, label, actorId)
      })
    },
    [workspaceId, actorId, wrapSave],
  )

  const addConstraint = useCallback(
    async (input: CreateConstraintInput) => {
      if (!workspaceId) return
      await wrapSave(async () => {
        await createConstraint(workspaceId, input, actorId)
      })
    },
    [workspaceId, actorId, wrapSave],
  )

  const editConstraint = useCallback(
    async (id: string, input: UpdateConstraintInput) => {
      if (!workspaceId) return
      await wrapSave(async () => {
        await updateConstraint(workspaceId, id, input, actorId)
      })
    },
    [workspaceId, actorId, wrapSave],
  )

  const removeConstraint = useCallback(
    async (id: string, label: string, kind: ConstraintKind) => {
      if (!workspaceId) return
      await wrapSave(async () => {
        await archiveConstraint(workspaceId, id, label, kind, actorId)
      })
    },
    [workspaceId, actorId, wrapSave],
  )

  const value = useMemo(
    () => ({
      profile,
      priorities,
      constraints,
      preferences,
      loading: loading || workspaceLoading,
      saving,
      error,
      refresh,
      updateProfile,
      addPriority,
      editPriority,
      removePriority,
      addConstraint,
      editConstraint,
      removeConstraint,
    }),
    [
      profile,
      priorities,
      constraints,
      preferences,
      loading,
      workspaceLoading,
      saving,
      error,
      refresh,
      updateProfile,
      addPriority,
      editPriority,
      removePriority,
      addConstraint,
      editConstraint,
      removeConstraint,
    ],
  )

  return (
    <FounderContextContext.Provider value={value}>{children}</FounderContextContext.Provider>
  )
}

export function useFounderContext() {
  const ctx = useContext(FounderContextContext)
  if (!ctx) throw new Error('useFounderContext must be used within FounderContextProvider')
  return ctx
}
