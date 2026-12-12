import { describe, expect, it } from 'vitest'
import { columnsFor, toCsv, toJson, withUtf8Bom } from '@/services/export'
import type { QuestionRow } from '@/types/exam'

const rows: QuestionRow[] = [
  {
    printIndex: 1,
    question: 'What is 2+2?',
    choice_A: '3',
    choice_B: '4',
    choice_C: '5',
    choice_D: '6',
    choice_E: '',
    choice_F: '',
    answer_letter: 'B',
    answer_index: '',
    answer_text: '4',
    section: 'Math',
  },
]

describe('export service', () => {
  it('builds dynamic columns without optional empty E/F columns', () => {
    expect(columnsFor(rows)).toEqual([
      'printIndex',
      'question',
      'choice_A',
      'choice_B',
      'choice_C',
      'choice_D',
      'answer_letter',
      'answer_index',
      'answer_text',
      'section',
    ])
  })

  it('serializes csv with headers and data rows', () => {
    const csv = toCsv(rows)
    expect(csv).toContain('printIndex,question,choice_A')
    expect(csv).toContain('1,What is 2+2?,3,4,5,6,B,,4,Math')
  })

  it('uses the selected delimiter when escaping CSV fields', () => {
    const csv = toCsv([{ ...rows[0], question: 'What is; 2+2?' }], ';')

    expect(csv).toContain('printIndex;question;choice_A')
    expect(csv).toContain('1;"What is; 2+2?";3;4;5;6;B;;4;Math')
  })

  it('adds a UTF-8 BOM only when enabled', () => {
    expect(withUtf8Bom('question', true)).toBe('\uFEFFquestion')
    expect(withUtf8Bom('question', false)).toBe('question')
  })

  it('serializes json with null for empty answer_index', () => {
    const json = JSON.parse(toJson(rows)) as Array<Record<string, unknown>>
    expect(json[0].answer_index).toBeNull()
    expect(json[0].answer_letter).toBe('B')
  })
})
