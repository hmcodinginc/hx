import { TopBar } from '@/app/layout/TopBar'
import { LoadingBlock } from '@/components/ui/loading'
import { useFounderContext } from '@/app/providers'
import { FounderProfileForm } from '@/features/founder-context/components/FounderProfileForm'
import { PrioritiesSection } from '@/features/founder-context/components/PrioritiesSection'
import { RulesSection } from '@/features/founder-context/components/RulesSection'

export function FounderContextPage() {
  const { loading, error, profile } = useFounderContext()

  return (
    <>
      <TopBar
        title="Founder Context"
        description="Operating context — company, priorities, constraints, and preferences"
      />
      <div className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-3xl space-y-8">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {loading ? (
            <LoadingBlock label="Loading founder context…" />
          ) : !profile ? (
            <div className="rounded-lg border border-border bg-surface/30 px-6 py-12 text-center text-muted">
              <p className="text-sm">No founder context found for this workspace.</p>
              <p className="mt-1 text-xs">
                Try signing out and back in to re-run workspace bootstrap.
              </p>
            </div>
          ) : (
            <>
              <FounderProfileForm />
              <PrioritiesSection />
              <RulesSection
                kind="constraint"
                title="Constraints"
                description="Hard rules HX must always respect — e.g. avoid paid APIs."
                emptyTitle="No constraints yet"
                emptyDescription="Add operating constraints that HX should never violate."
                defaultImportance="critical"
                placeholder="Avoid paid APIs"
              />
              <RulesSection
                kind="preference"
                title="Preferences"
                description="How HX should behave — communication style, defaults, workflows."
                emptyTitle="No preferences yet"
                emptyDescription="Add preferences to personalize HX responses."
                defaultImportance="high"
                placeholder="Prefer concise bullet summaries"
              />
            </>
          )}
        </div>
      </div>
    </>
  )
}
