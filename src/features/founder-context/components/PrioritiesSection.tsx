import { useState, type FormEvent } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, FieldError } from '@/components/ui/label'
import { ImportanceSelect } from '@/components/ui/hx-select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/loading'
import { useFounderContext } from '@/app/providers'
import type { MemoryImportance } from '@/types'
import { validatePriority } from '@/features/founder-context/validation'
import { MemoryItemMeta, PinToggle } from './MemoryItemMeta'

export function PrioritiesSection() {
  const { priorities, saving, addPriority, editPriority, removePriority } = useFounderContext()
  const [showForm, setShowForm] = useState(false)
  const [label, setLabel] = useState('')
  const [importance, setImportance] = useState<MemoryImportance>('critical')
  const [pinned, setPinned] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editLabel, setEditLabel] = useState('')
  const [editImportance, setEditImportance] = useState<MemoryImportance>('critical')
  const [editErrors, setEditErrors] = useState<Record<string, string>>({})

  function startEdit(item: (typeof priorities)[0]) {
    setEditingId(item.id)
    setEditLabel(item.label)
    setEditImportance(item.importance)
    setEditErrors({})
  }

  async function handleEdit(e: FormEvent, id: string, pinned: boolean) {
    e.preventDefault()
    const result = validatePriority({
      label: editLabel,
      importance: editImportance,
      pinned,
    })
    setEditErrors(result.errors)
    if (!result.valid) return

    await editPriority(id, {
      label: editLabel,
      importance: editImportance,
      pinned,
    })
    setEditingId(null)
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    const result = validatePriority({ label, importance, pinned })
    setErrors(result.errors)
    if (!result.valid) return

    await addPriority({ label, importance, pinned, sort_order: priorities.length })
    setLabel('')
    setImportance('critical')
    setPinned(false)
    setShowForm(false)
    setErrors({})
  }

  async function togglePin(id: string, current: boolean, item: (typeof priorities)[0]) {
    await editPriority(id, { pinned: !current, label: item.label, importance: item.importance })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Priorities</CardTitle>
          <CardDescription>What matters most — ranked into HX operating context.</CardDescription>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form
            onSubmit={handleAdd}
            className="space-y-3 rounded-lg border border-border bg-surface/40 p-4"
          >
            <div className="space-y-2">
              <Label htmlFor="priority_label">Priority</Label>
              <Input
                id="priority_label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Build revenue-generating products"
              />
              <FieldError message={errors.label} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="priority_importance">Importance</Label>
                <ImportanceSelect
                  id="priority_importance"
                  value={importance}
                  onChange={setImportance}
                  disabled={saving}
                />
              </div>
              <div className="flex items-end gap-2 pb-1">
                <PinToggle pinned={pinned} onToggle={() => setPinned((p) => !p)} />
                <span className="text-sm text-muted">Pin to context</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={saving}>
                Add priority
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {priorities.length === 0 ? (
          <EmptyState
            title="No priorities yet"
            description="Add what HX should treat as top-level operating priorities."
            action={
              !showForm ? (
                <Button variant="secondary" size="sm" onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4" />
                  Add first priority
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-2">
            {priorities.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-border bg-surface/30 p-4"
              >
                {editingId === item.id ? (
                  <form onSubmit={(e) => handleEdit(e, item.id, item.pinned)} className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor={`edit_priority_${item.id}`}>Priority</Label>
                      <Input
                        id={`edit_priority_${item.id}`}
                        value={editLabel}
                        onChange={(e) => setEditLabel(e.target.value)}
                      />
                      <FieldError message={editErrors.label} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`edit_importance_${item.id}`}>Importance</Label>
                      <ImportanceSelect
                        id={`edit_importance_${item.id}`}
                        value={editImportance}
                        onChange={setEditImportance}
                        disabled={saving}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" disabled={saving}>
                        Save
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start gap-2">
                    <MemoryItemMeta
                      label={item.label}
                      importance={item.importance}
                      pinned={item.pinned}
                      source={item.source}
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={saving}
                        onClick={() => startEdit(item)}
                        title="Edit priority"
                      >
                        <Pencil className="h-4 w-4 text-muted" />
                      </Button>
                      <PinToggle
                        pinned={item.pinned}
                        disabled={saving}
                        onToggle={() => togglePin(item.id, item.pinned, item)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={saving}
                        onClick={() => removePriority(item.id, item.label)}
                        title="Archive priority"
                      >
                        <Trash2 className="h-4 w-4 text-muted" />
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
