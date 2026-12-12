import { describe, expect, it } from 'vitest'
import { applyPrintIndexMode, removeDuplicateChoices } from '@/services/transform'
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