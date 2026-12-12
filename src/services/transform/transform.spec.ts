import { describe, expect, it } from 'vitest'
import { applyPrintIndexMode, removeDuplicateChoices, shuffleChoiceRows } from '@/services/transform'
import type { QuestionRow } from '@/types/exam'

const row: QuestionRow = {
  printIndex: 1,
  question: 'Choose the repeated option',
  choice_A: 'Repeated choice',
  choice_B: '  repeated   choice ',
  choice_C: 'Other choice',
  choice_D: 'Last choice',
  choice_E: '',
  choice_F: '',
  answer_letter: 'B',
  answer_index: 1,
  answer_text: '  repeated   choice ',
  section: 'S1',
}

describe('removeDuplicateChoices', () => {
  it('keeps the first duplicate and remaps the answer and derived fields', () => {
    const [fixed] = removeDuplicateChoices([row], 1)

    expect(fixed).toMatchObject({
      choice_A: 'Repeated choice',
      choice_B: 'Other choice',
      choice_C: 'Last choice',
      choice_D: '',
      answer_letter: 'A',
      answer_index: 1,
      answer_text: 'Repeated choice',
    })
  })

  it('leaves rows without duplicate choices unchanged', () => {
    const [unchanged] = removeDuplicateChoices([{ ...row, choice_B: 'Unique choice' }], 0)

    expect(unchanged).toEqual({ ...row, choice_B: 'Unique choice' })
  })
})

describe('applyPrintIndexMode', () => {
  const stagedRows = [{ ...row, printIndex: 7 }, { ...row, printIndex: 12 }]
  const existingRows = [{ ...row, printIndex: 4 }, { ...row, printIndex: 8 }]

  it('keeps imported printIndex values in keep mode', () => {
    expect(applyPrintIndexMode(stagedRows, existingRows, 'keep', 1).map((item) => item.printIndex)).toEqual([7, 12])
  })

  it('starts numbering at the configured value in start mode', () => {
    expect(applyPrintIndexMode(stagedRows, existingRows, 'start', 20).map((item) => item.printIndex)).toEqual([20, 21])
  })

  it('continues after the highest existing printIndex', () => {
    expect(applyPrintIndexMode(stagedRows, existingRows, 'continue', 1).map((item) => item.printIndex)).toEqual([9, 10])
  })

  it('starts continuation at 1 when there is no existing data', () => {
    expect(applyPrintIndexMode(stagedRows, [], 'continue', 1).map((item) => item.printIndex)).toEqual([1, 2])
  })
})

describe('shuffleChoiceRows', () => {
  it('shuffles unlocked choices and keeps derived answer fields aligned', () => {
    const [shuffled] = shuffleChoiceRows([row], 1, (items) => [...items].reverse()).rows

    expect(shuffled).toMatchObject({
      choice_A: 'Last choice',
      choice_B: 'Other choice',
      choice_C: '  repeated   choice ',
      choice_D: 'Repeated choice',
      answer_letter: 'C',
      answer_index: 3,
      answer_text: '  repeated   choice ',
    })
  })

  it('leaves locked answer-sensitive rows unchanged and reports their count', () => {
    const lockedRow = {
      ...row,
      choice_D: 'All of the above',
      answer_letter: 'D',
      answer_index: 4,
      answer_text: 'All of the above',
    }

    const result = shuffleChoiceRows([row, lockedRow], 1, (items) => [...items].reverse())

    expect(result.rows[1]).toBe(lockedRow)
    expect(result.skipped).toBe(1)
  })
})