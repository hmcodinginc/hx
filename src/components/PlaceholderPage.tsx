import { TopBar } from '@/app/layout/TopBar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface PlaceholderPageProps {
  title: string
  description: string
  phase: string
}

export function PlaceholderPage({ title, description, phase }: PlaceholderPageProps) {
  return (
    <>
      <TopBar title={title} description={description} />
      <div className="flex-1 overflow-auto p-8">
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Coming in {phase}</CardTitle>
            <CardDescription>
              Foundation is ready. Feature implementation is the next step.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              Schema, types, providers, and routing are in place. This module will be built
              according to the approved roadmap.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
