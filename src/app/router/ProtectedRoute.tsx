import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/app/providers'

export function ProtectedRoute() {
  const { user, loading, configured } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">Loading HX…</p>
      </div>
    )
  }

  if (!configured) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Configure Supabase</h1>
          <p className="mt-2 text-muted">
            Copy <code className="text-foreground">.env.example</code> to{' '}
            <code className="text-foreground">.env</code> and add your Supabase credentials.
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
