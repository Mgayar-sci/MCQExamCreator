import { describe, expect, it } from 'vitest'
import { validateRows } from '@/services/validate'
import type { QuestionRow } from '@/types/exam'

const baseRow: QuestionRow = {
  printIndex: 1,
  question: 'Sample?',
  choice_A: 'One',
  choice_B: 'Two',
  choice_C: 'Three',
  choice_D: 'Four',
  choice_E: '',
  choice_F: '',
  answer_letter: 'B',
  answer_index: 1,
  answer_text: 'Two',
  section: 'S',
}

describe('validateRows', () => {
  it('returns no errors for valid rows', () => {
    const result = validateRows([baseRow])

    expect(result.issues).toEqual([])
    expect(result.gap).toBe(false)
    expect(result.dupIdx).toBe(false)
  })

  it('flags duplicates and invalid answer targets', () => {
    const invalid: QuestionRow = {
      ...baseRow,
      printIndex: 1,
      question: 'Sample?',
      choice_B: '',
      answer_letter: 'B',
    }

    const result = validateRows([baseRow, invalid])

    expect(result.dupIdx).toBe(true)
    expect(result.dupQ.has(1)).toBe(true)
    expect(result.issues.some((issue) => issue.msg.includes('answer B points to a blank choice'))).toBe(true)
  })

  it('identifies each choice participating in a normalized duplicate', () => {
    const duplicateChoices: QuestionRow = {
      ...baseRow,
      choice_C: ' two ',
      answer_letter: 'C',
    }

    const result = validateRows([duplicateChoices])

    expect(result.dupChoices.get(0)).toEqual(new Set(['B', 'C']))
    expect(result.issues.some((issue) => issue.msg === 'duplicate choices')).toBe(true)
  })
})
