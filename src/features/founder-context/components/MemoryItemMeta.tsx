import { IMPORTANCE_LABELS, SOURCE_LABELS } from '@/types'
import type { MemoryImportance, MemorySource } from '@/types'
import { Badge } from '@/components/ui/badge'
import { Pin } from 'lucide-react'
import { cn } from '@/lib/utils'

const importanceVariant: Record<
  MemoryImportance,
  'critical' | 'high' | 'medium' | 'low'
> = {
  critical: 'critical',
  high: 'high',
  medium: 'medium',
  low: 'low',
}

interface MemoryItemMetaProps {
  label: string
  description?: string | null
  importance: MemoryImportance
  pinned: boolean
  source: MemorySource
}

export function MemoryItemMeta({
  label,
  description,
  importance,
  pinned,
  source,
}: MemoryItemMetaProps) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-medium text-foreground">{label}</p>
        {pinned && (
          <Badge variant="pin" className="gap-1">
            <Pin className="h-3 w-3" />
            Pinned
          </Badge>
        )}
        <Badge variant={importanceVariant[importance]}>{IMPORTANCE_LABELS[importance]}</Badge>
        <Badge variant="source">{SOURCE_LABELS[source]}</Badge>
      </div>
      {description && (
        <p className="mt-1 text-sm text-muted">{description}</p>
      )}
    </div>
  )
}

export function PinToggle({
  pinned,
  onToggle,
  disabled,
}: {
  pinned: boolean
  onToggle: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        'rounded-md p-2 transition-colors',
        pinned
          ? 'bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25'
          : 'text-muted hover:bg-surface-hover hover:text-foreground',
      )}
      title={pinned ? 'Unpin' : 'Pin'}
    >
      <Pin className="h-4 w-4" />
    </button>
  )
}
