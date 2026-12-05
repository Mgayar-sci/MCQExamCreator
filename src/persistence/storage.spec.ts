import { describe, expect, it, vi } from 'vitest'
import { CURRENT_STORAGE_KEY, LEGACY_STORAGE_KEY } from '@/constants/exam'
import { loadRowsWithLegacyFallback, persistRows } from '@/persistence/storage'
import type { QuestionRow } from '@/types/exam'

const sampleRows: QuestionRow[] = [
  {
    printIndex: 1,
    question: 'Legacy question',
    choice_A: 'A1',
    choice_B: 'B1',
    choice_C: 'C1',
    choice_D: 'D1',
    choice_E: '',
    choice_F: '',
    answer_letter: 'A',
    answer_index: 0,
    answer_text: 'A1',
    section: 'Legacy',
  },
]

describe('storage adapter', () => {
  it('loads current storage first when available', () => {
    localStorage.clear()
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(sampleRows))

    const result = loadRowsWithLegacyFallback()

    expect(result).toHaveLength(1)
    expect(result[0].question).toBe('Legacy question')
  })

  it('falls back to legacy and migrates into current key', () => {
    localStorage.clear()
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify({ data: sampleRows }))

    const result = loadRowsWithLegacyFallback()

    expect(result).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]')).toHaveLength(1)
  })

  it('persists rows into current key', () => {
    localStorage.clear()
    persistRows(sampleRows)

    expect(localStorage.getItem(CURRENT_STORAGE_KEY)).toContain('Legacy question')
  })

  it('returns empty when storage payload is invalid', () => {
    localStorage.clear()
    localStorage.setItem(CURRENT_STORAGE_KEY, '{bad-json')
    const spy = vi.spyOn(localStorage, 'setItem')

    const result = loadRowsWithLegacyFallback()

    expect(result).toEqual([])
    expect(spy).not.toHaveBeenCalledWith(CURRENT_STORAGE_KEY, expect.stringContaining('bad-json'))
  })
})
