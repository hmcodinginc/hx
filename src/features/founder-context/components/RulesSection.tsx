import { useState, type FormEvent } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label, FieldError } from '@/components/ui/label'
import { ImportanceSelect } from '@/components/ui/hx-select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/loading'
import { useFounderContext } from '@/app/providers'
import type { ConstraintKind, MemoryImportance } from '@/types'
import { validateConstraint } from '@/features/founder-context/validation'
import { MemoryItemMeta, PinToggle } from './MemoryItemMeta'

interface RulesSectionProps {
  kind: ConstraintKind
  title: string
  description: string
  emptyTitle: string
  emptyDescription: string
  defaultImportance: MemoryImportance
  placeholder: string
}

export function RulesSection({
  kind,
  title,
  description,
  emptyTitle,
  emptyDescription,
  defaultImportance,
  placeholder,
}: RulesSectionProps) {
  const { constraints, preferences, saving, addConstraint, editConstraint, removeConstraint } =
    useFounderContext()

  const items = kind === 'constraint' ? constraints : preferences

  const [showForm, setShowForm] = useState(false)
  const [label, setLabel] = useState('')
  const [itemDescription, setItemDescription] = useState('')
  const [importance, setImportance] = useState<MemoryImportance>(defaultImportance)
  const [pinned, setPinned] = useState(kind === 'constraint')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editLabel, setEditLabel] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editImportance, setEditImportance] = useState<MemoryImportance>(defaultImportance)
  const [editErrors, setEditErrors] = useState<Record<string, string>>({})

  function startEdit(item: (typeof items)[0]) {
    setEditingId(item.id)
    setEditLabel(item.label)
    setEditDescription(item.description ?? '')
    setEditImportance(item.importance)
    setEditErrors({})
  }

  async function handleEdit(e: FormEvent, id: string, pinned: boolean) {
    e.preventDefault()
    const result = validateConstraint({
      label: editLabel,
      description: editDescription,
      importance: editImportance,
      pinned,
    })
    setEditErrors(result.errors)
    if (!result.valid) return

    await editConstraint(id, {
      label: editLabel,
      description: editDescription || null,
      importance: editImportance,
      pinned,
    })
    setEditingId(null)
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    const result = validateConstraint({
      label,
      description: itemDescription,
      importance,
      pinned,
    })
    setErrors(result.errors)
    if (!result.valid) return

    await addConstraint({
      kind,
      label,
      description: itemDescription || null,
      importance,
      pinned,
    })
    setLabel('')
    setItemDescription('')
    setImportance(defaultImportance)
    setPinned(kind === 'constraint')
    setShowForm(false)
    setErrors({})
  }

  async function togglePin(id: string, current: boolean, item: (typeof items)[0]) {
    await editConstraint(id, {
      pinned: !current,
      label: item.label,
      importance: item.importance,
      description: item.description,
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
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
              <Label htmlFor={`${kind}_label`}>Label</Label>
              <Input
                id={`${kind}_label`}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={placeholder}
              />
              <FieldError message={errors.label} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${kind}_description`}>Description (optional)</Label>
              <Textarea
                id={`${kind}_description`}
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                rows={2}
              />
              <FieldError message={errors.description} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`${kind}_importance`}>Importance</Label>
                <ImportanceSelect
                  id={`${kind}_importance`}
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
                Add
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

        {items.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            action={
              !showForm ? (
                <Button variant="secondary" size="sm" onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4" />
                  Add first
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-border bg-surface/30 p-4"
              >
                {editingId === item.id ? (
                  <form onSubmit={(e) => handleEdit(e, item.id, item.pinned)} className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor={`edit_${kind}_${item.id}`}>Label</Label>
                      <Input
                        id={`edit_${kind}_${item.id}`}
                        value={editLabel}
                        onChange={(e) => setEditLabel(e.target.value)}
                      />
                      <FieldError message={editErrors.label} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`edit_desc_${item.id}`}>Description</Label>
                      <Textarea
                        id={`edit_desc_${item.id}`}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows={2}
                      />
                      <FieldError message={editErrors.description} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`edit_imp_${item.id}`}>Importance</Label>
                      <ImportanceSelect
                        id={`edit_imp_${item.id}`}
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
                      description={item.description}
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
                        title="Edit"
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
                        onClick={() => removeConstraint(item.id, item.label, kind)}
                        title="Archive"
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
