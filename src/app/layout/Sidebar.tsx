import { NavLink } from 'react-router-dom'
import {
  Brain,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFounderContext } from '@/app/providers'
import { useOllama } from '@/app/providers'
import { Badge } from '@/components/ui/badge'

const navItems = [
  { to: '/chat', label: 'Chat', icon: MessageSquare },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/people', label: 'People', icon: Users },
  { to: '/knowledge', label: 'Knowledge', icon: Brain },
  { to: '/founder-context', label: 'Founder Context', icon: LayoutDashboard },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const { status, model } = useOllama()
  const { profile, loading: founderLoading, priorities, constraints } = useFounderContext()

  const pinnedCount =
    priorities.filter((p) => p.pinned).length + constraints.filter((c) => c.pinned).length

  const statusVariant =
    status === 'connected' ? 'default' : status === 'checking' ? 'medium' : 'critical'

  const statusLabel =
    status === 'connected'
      ? 'Ollama connected'
      : status === 'checking'
        ? 'Checking Ollama…'
        : status === 'wrong_model'
          ? 'Model not found'
          : 'Ollama offline'

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-surface/30 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 border-b border-border px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-muted">
          <span className="text-sm font-bold text-accent">HX</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-tight">
            {founderLoading ? 'Loading…' : (profile?.company_name ?? 'HX')}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {founderLoading ? '…' : (profile?.founder_name ?? 'AI Operating System')}
          </p>
        </div>
      </div>

      {!founderLoading && pinnedCount > 0 && (
        <div className="border-b border-border px-4 py-3">
          <p className="text-xs font-medium text-muted-foreground">Pinned context</p>
          <p className="mt-0.5 text-xs text-foreground">{pinnedCount} active pins</p>
        </div>
      )}

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-accent-muted text-foreground'
                  : 'text-muted hover:bg-surface-hover hover:text-foreground',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-border p-4">
        <Badge variant={statusVariant} className="w-full justify-center">
          {statusLabel}
        </Badge>
        <p className="text-center text-xs text-muted-foreground">{model}</p>
      </div>
    </aside>
  )
}
