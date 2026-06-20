import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { GenerationPhase } from '@/features/chat/lib/chat-state'

interface AssistantGenerationBubbleProps {
  phase: GenerationPhase
  streamContent: string
  errorMessage: string | null
}

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-label="Thinking">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:300ms]" />
    </span>
  )
}

export function AssistantGenerationBubble({
  phase,
  streamContent,
  errorMessage,
}: AssistantGenerationBubbleProps) {
  const isError = phase === 'error'
  const isThinking = phase === 'thinking' && !streamContent

  return (
    <li
      className={cn(
        'mr-8 rounded-lg border px-4 py-3 text-sm',
        isError
          ? 'border-red-500/30 bg-red-500/10 text-red-200'
          : 'border-border bg-surface/40 text-foreground',
      )}
    >
      <Badge variant={isError ? 'critical' : 'secondary'} className="mb-2">
        assistant
      </Badge>
      {isError ? (
        <p className="whitespace-pre-wrap">{errorMessage ?? 'Generation failed.'}</p>
      ) : isThinking ? (
        <p className="flex items-center gap-2 text-muted">
          Thinking
          <ThinkingDots />
        </p>
      ) : (
        <p className="whitespace-pre-wrap">{streamContent}</p>
      )}
    </li>
  )
}
