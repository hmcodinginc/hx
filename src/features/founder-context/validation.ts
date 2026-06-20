import type { MemoryImportance } from '@/types'

const MAX_NAME = 120
const MAX_LABEL = 200
const MAX_TEXT = 2000

export interface ValidationResult {
  valid: boolean
  errors: Record<string, string>
}

export interface FounderProfileForm {
  founder_name: string
  company_name: string
  company_description: string
  mission: string
}

export interface PriorityForm {
  label: string
  importance: MemoryImportance
  pinned: boolean
}

export interface ConstraintForm {
  label: string
  description: string
  importance: MemoryImportance
  pinned: boolean
}

function requiredText(value: string, field: string, max: number, errors: Record<string, string>) {
  const trimmed = value.trim()
  if (!trimmed) {
    errors[field] = 'This field is required'
    return
  }
  if (trimmed.length > max) {
    errors[field] = `Must be ${max} characters or fewer`
  }
}

function optionalText(value: string, field: string, max: number, errors: Record<string, string>) {
  if (value.trim().length > max) {
    errors[field] = `Must be ${max} characters or fewer`
  }
}

export function validateFounderProfile(form: FounderProfileForm): ValidationResult {
  const errors: Record<string, string> = {}
  requiredText(form.founder_name, 'founder_name', MAX_NAME, errors)
  requiredText(form.company_name, 'company_name', MAX_NAME, errors)
  optionalText(form.company_description, 'company_description', MAX_TEXT, errors)
  optionalText(form.mission, 'mission', MAX_TEXT, errors)
  return { valid: Object.keys(errors).length === 0, errors }
}

export function validatePriority(form: PriorityForm): ValidationResult {
  const errors: Record<string, string> = {}
  requiredText(form.label, 'label', MAX_LABEL, errors)
  return { valid: Object.keys(errors).length === 0, errors }
}

export function validateConstraint(form: ConstraintForm): ValidationResult {
  const errors: Record<string, string> = {}
  requiredText(form.label, 'label', MAX_LABEL, errors)
  optionalText(form.description, 'description', MAX_TEXT, errors)
  return { valid: Object.keys(errors).length === 0, errors }
}
