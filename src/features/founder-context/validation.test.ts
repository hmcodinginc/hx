import { describe, expect, it } from 'vitest'
import {
  validateConstraint,
  validateFounderProfile,
  validatePriority,
} from './validation'

describe('validateFounderProfile', () => {
  it('accepts valid profile', () => {
    const result = validateFounderProfile({
      founder_name: 'Harmit',
      company_name: 'HM Coding',
      company_description: '',
      mission: 'Build revenue products',
    })
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('requires founder and company name', () => {
    const result = validateFounderProfile({
      founder_name: '  ',
      company_name: '',
      company_description: '',
      mission: '',
    })
    expect(result.valid).toBe(false)
    expect(result.errors.founder_name).toBeDefined()
    expect(result.errors.company_name).toBeDefined()
  })

  it('rejects overly long mission', () => {
    const result = validateFounderProfile({
      founder_name: 'Harmit',
      company_name: 'HM Coding',
      company_description: '',
      mission: 'x'.repeat(2001),
    })
    expect(result.valid).toBe(false)
    expect(result.errors.mission).toBeDefined()
  })
})

describe('validatePriority', () => {
  it('requires label', () => {
    const result = validatePriority({
      label: '',
      importance: 'critical',
      pinned: true,
    })
    expect(result.valid).toBe(false)
    expect(result.errors.label).toBeDefined()
  })
})

describe('validateConstraint', () => {
  it('accepts valid constraint', () => {
    const result = validateConstraint({
      label: 'Avoid paid APIs',
      description: '',
      importance: 'critical',
      pinned: true,
    })
    expect(result.valid).toBe(true)
  })
})
