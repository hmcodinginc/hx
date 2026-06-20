import { TopBar } from '@/app/layout/TopBar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useOllama } from '@/app/providers'

export function SettingsPage() {
  const { baseUrl, model, status, models, setBaseUrl, setModel, recheck } = useOllama()

  return (
    <>
      <TopBar title="Settings" description="Ollama and application configuration" />
      <div className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-lg space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ollama</CardTitle>
              <CardDescription>Local AI inference settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted">Status:</span>
                <Badge variant={status === 'connected' ? 'default' : 'critical'}>
                  {status}
                </Badge>
              </div>
              <div className="space-y-2">
                <label htmlFor="baseUrl" className="text-sm font-medium">
                  Base URL
                </label>
                <Input
                  id="baseUrl"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="model" className="text-sm font-medium">
                  Model
                </label>
                <Input
                  id="model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  list="ollama-models"
                />
                <datalist id="ollama-models">
                  {models.map((m) => (
                    <option key={m.name} value={m.name} />
                  ))}
                </datalist>
              </div>
              <Button variant="secondary" onClick={() => recheck()}>
                Test connection
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
