import { useState } from 'react'
import { ChevronDown, ChevronUp, Copy, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { ChatContextBundle } from '@/types'
import { cn } from '@/lib/utils'

interface ContextDebugPanelProps {
  bundle: ChatContextBundle | null
}

export function ContextDebugPanel({ bundle }: ContextDebugPanelProps) {
  const [open, setOpen] = useState(true)
  const [showPrompt, setShowPrompt] = useState(false)

  if (!bundle) {
    return (
      <div className="border-t border-border bg-surface/20 px-4 py-3 text-sm text-muted">
        Send a message to inspect memory injection and context.
      </div>
    )
  }

  const { metadata, memoryVerification, systemPrompt, ollamaMessages } = bundle
  const hasWarnings = memoryVerification.warnings.length > 0
  const verificationOk = !hasWarnings

  async function copyPrompt() {
    await navigator.clipboard.writeText(systemPrompt)
  }

  return (
    <div className="border-t border-border bg-surface/20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-surface-hover"
      >
        <span className="flex items-center gap-2">
          Context debug
          {verificationOk ? (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Memory OK
            </Badge>
          ) : (
            <Badge variant="critical" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              {memoryVerification.warnings.length} warning(s)
            </Badge>
          )}
        </span>
        {open ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
      </button>

      {open && (
        <div className="space-y-4 border-t border-border px-4 py-4 text-sm">
          {/* Memory verification — primary section */}
          <section className="space-y-3 rounded-lg border border-border bg-[#18181b] p-4">
            <h4 className="font-semibold text-foreground">Memory verification</h4>

            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Memory sources included
              </p>
              {memoryVerification.memorySourcesIncluded.length === 0 ? (
                <p className="text-muted">None</p>
              ) : (
                <ul className="space-y-1">
                  {memoryVerification.memorySourcesIncluded.map((source) => (
                    <li key={source} className="font-mono text-foreground">
                      • {source}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Injected memories
              </p>
              {memoryVerification.injectedMemories.length === 0 ? (
                <p className="text-muted">None</p>
              ) : (
                <ul className="space-y-1">
                  {memoryVerification.injectedMemories.map((mem) => (
                    <li key={mem} className="text-foreground">
                      • {mem}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {hasWarnings && (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3">
                <p className="mb-2 flex items-center gap-1.5 font-medium text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  HX may have forgotten a memory
                </p>
                <ul className="space-y-1 text-amber-200/90">
                  {memoryVerification.warnings.map((w) => (
                    <li key={w}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-2 text-xs text-muted sm:grid-cols-2">
              <p>
                DB pinned priorities:{' '}
                <span className="font-mono text-foreground">
                  {metadata.dbCounts.founder_priorities_pinned}
                </span>
              </p>
              <p>
                DB pinned constraints:{' '}
                <span className="font-mono text-foreground">
                  {metadata.dbCounts.constraints_pinned}
                </span>
              </p>
              <p>
                DB pinned preferences:{' '}
                <span className="font-mono text-foreground">
                  {metadata.dbCounts.preferences_pinned}
                </span>
              </p>
              <p>
                Priorities total (active):{' '}
                <span className="font-mono text-foreground">
                  {metadata.dbCounts.founder_priorities_total}
                </span>
              </p>
            </div>
          </section>

          {/* Metrics */}
          <div className="grid gap-2 text-xs text-muted sm:grid-cols-3">
            <p>
              Est. tokens:{' '}
              <span className="font-mono text-foreground">{metadata.tokenEstimate}</span>
            </p>
            <p>
              Characters:{' '}
              <span className="font-mono text-foreground">{metadata.characterCount}</span>
            </p>
            <p>
              Messages sent:{' '}
              <span className="font-mono text-foreground">{metadata.messageCount}</span>
            </p>
          </div>

          {/* System prompt */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowPrompt((v) => !v)}
                className="text-xs font-medium text-muted hover:text-foreground"
              >
                {showPrompt ? 'Hide' : 'Show'} system prompt
              </button>
              <Button type="button" variant="ghost" size="sm" onClick={copyPrompt}>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            {showPrompt && (
              <pre
                className={cn(
                  'max-h-48 overflow-auto rounded-md border border-border bg-[#09090b] p-3',
                  'font-mono text-xs text-foreground whitespace-pre-wrap',
                )}
              >
                {systemPrompt}
              </pre>
            )}
          </div>

          {/* Full payload */}
          <details className="text-xs">
            <summary className="cursor-pointer text-muted hover:text-foreground">
              Ollama messages payload ({ollamaMessages.length})
            </summary>
            <pre className="mt-2 max-h-40 overflow-auto rounded-md border border-border bg-[#09090b] p-3 font-mono text-xs text-muted whitespace-pre-wrap">
              {JSON.stringify(ollamaMessages, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  )
}
