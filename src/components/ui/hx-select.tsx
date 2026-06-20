import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MemoryImportance } from '@/types'
import { IMPORTANCE_LABELS } from '@/types'

export interface HxSelectOption<T extends string = string> {
  value: T
  label: string
}

export interface HxSelectProps<T extends string = string> {
  id?: string
  value: T
  options: HxSelectOption<T>[]
  onChange: (value: T) => void
  disabled?: boolean
  placeholder?: string
  className?: string
  'aria-label'?: string
}

const IMPORTANCE_OPTIONS: MemoryImportance[] = ['critical', 'high', 'medium', 'low']

export function ImportanceSelect({
  id,
  value,
  onChange,
  disabled,
  className,
}: {
  id?: string
  value: MemoryImportance
  onChange: (value: MemoryImportance) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <HxSelect
      id={id}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={className}
      options={IMPORTANCE_OPTIONS.map((opt) => ({
        value: opt,
        label: IMPORTANCE_LABELS[opt],
      }))}
    />
  )
}

export function HxSelect<T extends string = string>({
  id,
  value,
  options,
  onChange,
  disabled = false,
  placeholder = 'Select…',
  className,
  'aria-label': ariaLabel,
}: HxSelectProps<T>) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const listboxId = `${triggerId}-listbox`

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(0)

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = options[selectedIndex]

  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  const openMenu = useCallback(() => {
    if (disabled) return
    setHighlightIndex(selectedIndex >= 0 ? selectedIndex : 0)
    setOpen(true)
  }, [disabled, selectedIndex])

  const selectAt = useCallback(
    (index: number) => {
      const option = options[index]
      if (!option) return
      onChange(option.value)
      close()
    },
    [options, onChange, close],
  )

  useEffect(() => {
    if (!open) return

    function handlePointerDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!open) {
          openMenu()
        } else {
          setHighlightIndex((i) => Math.min(i + 1, options.length - 1))
        }
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!open) {
          openMenu()
        } else {
          setHighlightIndex((i) => Math.max(i - 1, 0))
        }
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (open) {
          selectAt(highlightIndex)
        } else {
          openMenu()
        }
        break
      case 'Escape':
        e.preventDefault()
        if (open) close()
        break
      case 'Home':
        e.preventDefault()
        if (open) setHighlightIndex(0)
        break
      case 'End':
        e.preventDefault()
        if (open) setHighlightIndex(options.length - 1)
        break
      default:
        break
    }
  }

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-md border border-border',
          'bg-surface px-3 py-2 text-sm text-foreground',
          'transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
          'disabled:cursor-not-allowed disabled:opacity-50',
          open && 'border-accent/40 ring-2 ring-accent/30',
        )}
      >
        <span className={cn('truncate text-left', !selected && 'text-muted-foreground')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn('h-4 w-4 shrink-0 text-muted transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={triggerId}
          className={cn(
            'absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border',
            'bg-[#18181b] p-1 shadow-xl shadow-black/40',
            'backdrop-blur-sm',
          )}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value
            const isHighlighted = index === highlightIndex

            return (
              <li
                key={option.value}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightIndex(index)}
                onClick={() => selectAt(index)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-sm px-3 py-2 text-sm',
                  'text-foreground transition-colors',
                  isHighlighted && 'bg-surface-hover',
                  isSelected && 'bg-accent-muted font-medium text-foreground',
                  !isSelected && !isHighlighted && 'hover:bg-surface-hover',
                )}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
