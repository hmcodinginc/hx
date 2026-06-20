import { describe, expect, it } from 'vitest'
import { verifyMemoryInjection } from './memory-verification'

describe('verifyMemoryInjection', () => {
  const tier1 = {
    profile: {
      id: '1',
      workspace_id: 'w',
      founder_name: 'Harmit',
      company_name: 'HM Coding',
      company_description: null,
      mission: null,
      source: 'manual' as const,
      updated_at: '',
    },
    pinnedPriorities: [
      {
        id: 'p1',
        workspace_id: 'w',
        label: 'Build future',
        importance: 'critical' as const,
        pinned: true,
        source: 'manual' as const,
        sort_order: 0,
        status: 'active' as const,
        created_at: '',
        updated_at: '',
      },
    ],
    pinnedConstraints: [
      {
        id: 'c1',
        workspace_id: 'w',
        kind: 'constraint' as const,
        label: 'Avoid spending money',
        description: null,
        importance: 'critical' as const,
        pinned: true,
        source: 'manual' as const,
        project_id: null,
        status: 'active' as const,
        created_at: '',
        updated_at: '',
      },
    ],
    pinnedPreferences: [],
  }

  it('passes when all pinned labels are in prompt', () => {
    const prompt = `
      Harmit at HM Coding
      Build future
      Avoid spending money
    `
    const result = verifyMemoryInjection(prompt, tier1, {
      founder_priorities_total: 1,
      founder_priorities_pinned: 1,
      constraints_pinned: 1,
      preferences_pinned: 0,
    })
    expect(result.warnings).toHaveLength(0)
    expect(result.injectedMemories).toContain('Build future')
    expect(result.injectedMemories).toContain('Avoid spending money')
    expect(result.memorySourcesIncluded).toContain('founder_context')
    expect(result.memorySourcesIncluded).toContain('founder_priorities')
    expect(result.memorySourcesIncluded).toContain('constraints')
  })

  it('warns when pinned memory missing from prompt', () => {
    const prompt = 'Harmit at HM Coding only'
    const result = verifyMemoryInjection(prompt, tier1, {
      founder_priorities_total: 1,
      founder_priorities_pinned: 1,
      constraints_pinned: 1,
      preferences_pinned: 0,
    })
    expect(result.warnings.some((w) => w.includes('Build future'))).toBe(true)
    expect(result.warnings.some((w) => w.includes('Avoid spending money'))).toBe(true)
  })

  it('warns when DB count shows pinned but none loaded', () => {
    const result = verifyMemoryInjection('empty', { ...tier1, pinnedPriorities: [] }, {
      founder_priorities_total: 2,
      founder_priorities_pinned: 2,
      constraints_pinned: 0,
      preferences_pinned: 0,
    })
    expect(result.warnings.some((w) => w.includes('DB reports 2'))).toBe(true)
  })
})
