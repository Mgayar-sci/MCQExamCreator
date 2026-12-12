import { describe, expect, it } from 'vitest'
import { removeDuplicateChoices } from '@/services/transform'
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