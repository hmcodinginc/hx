import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Workspace } from '@/types'
import { bootstrapWorkspace, getWorkspaceForUser } from '@/lib/supabase'
import { useAuth } from './AuthProvider'

interface WorkspaceContextValue {
  workspace: Workspace | null
  loading: boolean
  refresh: () => Promise<void>
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, configured } = useAuth()
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    if (!user || !configured) {
      setWorkspace(null)
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      let ws = await getWorkspaceForUser(user.id)
      if (!ws) {
        await bootstrapWorkspace(user.id, user.user_metadata?.display_name)
        ws = await getWorkspaceForUser(user.id)
      }
      setWorkspace(ws as Workspace | null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [user?.id, configured])

  const value = useMemo(
    () => ({ workspace, loading, refresh }),
    [workspace, loading],
  )

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider')
  return ctx
}
