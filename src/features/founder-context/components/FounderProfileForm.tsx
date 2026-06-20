import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label, FieldError } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useFounderContext } from '@/app/providers'
import {
  validateFounderProfile,
  type FounderProfileForm,
} from '@/features/founder-context/validation'

export function FounderProfileForm() {
  const { profile, saving, updateProfile } = useFounderContext()
  const [form, setForm] = useState<FounderProfileForm>({
    founder_name: '',
    company_name: '',
    company_description: '',
    mission: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    setForm({
      founder_name: profile.founder_name,
      company_name: profile.company_name,
      company_description: profile.company_description ?? '',
      mission: profile.mission ?? '',
    })
  }, [profile])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    const result = validateFounderProfile(form)
    setErrors(result.errors)
    if (!result.valid) return

    await updateProfile({
      founder_name: form.founder_name,
      company_name: form.company_name,
      company_description: form.company_description || null,
      mission: form.mission || null,
    })
    setSaved(true)
  }

  if (!profile) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Founder & Company</CardTitle>
        <CardDescription>
          Core operating identity — always loaded into HX memory.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="founder_name">Founder name</Label>
              <Input
                id="founder_name"
                value={form.founder_name}
                onChange={(e) => setForm((f) => ({ ...f, founder_name: e.target.value }))}
              />
              <FieldError message={errors.founder_name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company_name">Company</Label>
              <Input
                id="company_name"
                value={form.company_name}
                onChange={(e) => setForm((f) => ({ ...f, company_name: e.target.value }))}
              />
              <FieldError message={errors.company_name} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_description">Company description</Label>
            <Textarea
              id="company_description"
              value={form.company_description}
              onChange={(e) => setForm((f) => ({ ...f, company_description: e.target.value }))}
              rows={3}
            />
            <FieldError message={errors.company_description} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mission">Mission</Label>
            <Textarea
              id="mission"
              value={form.mission}
              onChange={(e) => setForm((f) => ({ ...f, mission: e.target.value }))}
              rows={3}
            />
            <FieldError message={errors.mission} />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save profile'}
            </Button>
            {saved && <span className="text-sm text-success">Saved</span>}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
