import { describe, expect, it } from 'vitest'
import { buildExamKeyCsv, buildPrintableExamHtml, type PrintableBuildOptions } from '@/services/export/printable'
import type { QuestionRow } from '@/types/exam'

const sampleRow: QuestionRow = {
  printIndex: 1,
  question: 'Capital of France?',
  choice_A: 'Berlin',
  choice_B: 'Paris',
  choice_C: 'Rome',
  choice_D: 'Madrid',
  choice_E: '',
  choice_F: '',
  answer_letter: 'B',
  answer_index: 1,
  answer_text: 'Paris',
  section: 'Geo',
}

const options: PrintableBuildOptions = {
  metadata: {
    institution: 'Faculty of Science',
    title: 'Midterm Exam',
    course: 'Computer Graphics',
    code: 'CG101',
    department: 'CS',
    duration: '60 minutes',
    totalMark: '20',
    instructions: 'Choose one answer.',
  },
  layout: {
    twoColumn: false,
    compactChoices: true,
    showAnswerGrid: true,
    answersPerRow: 20,
    showPerQuestionMark: true,
    showSectionHeadings: true,
    keyMode: 'after',
  },
}

describe('printable export', () => {
  it('builds printable html with answer key pages when key mode is after', () => {
    const html = buildPrintableExamHtml([[sampleRow], [sampleRow]], options)

    expect(html).toContain('<title>Midterm Exam</title>')
    expect(html).toContain('Version 1')
    expect(html).toContain('Version 2')
    expect(html).toContain('Correct answers')
    expect(html).toContain('Capital of France?')
  })

  it('omits answer key pages when key mode is none', () => {
    const html = buildPrintableExamHtml([[sampleRow]], {
      ...options,
      layout: { ...options.layout, keyMode: 'none' },
    })

    expect(html).not.toContain('Correct answers')
    expect(html).toContain('Answer table')
  })

  it('builds key csv with stable version, number, and answer mapping', () => {
    const csv = buildExamKeyCsv([[sampleRow], [sampleRow]])

    expect(csv).toContain('version,number,answer_letter,printIndex,section')
    expect(csv).toContain('1,1,B,1,"Geo"')
    expect(csv).toContain('2,1,B,1,"Geo"')
  })
})
