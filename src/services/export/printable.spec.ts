import { describe, expect, it } from 'vitest'
import { buildExamKeyCsv, buildExamKeyJson, buildFullExamCsv, buildFullExamJson, buildPrintableExamHtml, buildStandaloneAnswerKeyHtml, buildStandaloneExamHtml, type PrintableBuildOptions } from '@/services/export/printable'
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
    questionOrderShuffled: false,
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
    expect(html).toContain('Answer sheet — write the letter of your answer under the question number')
    expect(html).toContain('<table class="grid">')
    expect(html).toContain('<small class="qm">(20 mark)</small>')
    expect(html).toContain('Capital of France?')
  })

  it('omits answer key pages when key mode is none', () => {
    const html = buildPrintableExamHtml([[sampleRow]], {
      ...options,
      layout: { ...options.layout, keyMode: 'none' },
    })

    expect(html).not.toContain('Correct answers')
    expect(html).toContain('Answer sheet — write the letter of your answer under the question number')
  })

  it('hides per-question mark badge when showPerQuestionMark is disabled', () => {
    const html = buildPrintableExamHtml([[sampleRow]], {
      ...options,
      layout: { ...options.layout, showPerQuestionMark: false },
    })

    expect(html).not.toContain('class="qm"')
  })

  it('renders section headings when enabled even if questionOrderShuffled is true', () => {
    const html = buildPrintableExamHtml([[sampleRow]], {
      ...options,
      layout: { ...options.layout, questionOrderShuffled: true, showSectionHeadings: true },
    })

    expect(html).toContain('<h2 dir="auto">Geo</h2>')
  })

  it('builds key csv with stable version, number, and answer mapping', () => {
    const csv = buildExamKeyCsv([[sampleRow], [sampleRow]])

    expect(csv).toContain('version,number,answer_letter,printIndex,section')
    expect(csv).toContain('1,1,B,1,"Geo"')
    expect(csv).toContain('2,1,B,1,"Geo"')
  })

  it('builds full exam csv with versioned questions and choices', () => {
    const csv = buildFullExamCsv([[sampleRow], [sampleRow]])

    expect(csv).toContain('version,number,printIndex,question,choice_A,choice_B,choice_C,choice_D')
    expect(csv).toContain('1,1,1,Capital of France?,Berlin,Paris,Rome,Madrid,B,1,Paris,Geo')
    expect(csv).toContain('2,1,1,Capital of France?,Berlin,Paris,Rome,Madrid,B,1,Paris,Geo')
  })

  it('builds exam key JSON with stable version, number, and answer mapping', () => {
    const records = JSON.parse(buildExamKeyJson([[sampleRow], [sampleRow]]))

    expect(records).toHaveLength(2)
    expect(records[0]).toMatchObject({ version: 1, number: 1, answer_letter: 'B', printIndex: 1, section: 'Geo' })
    expect(records[1]).toMatchObject({ version: 2, number: 1, answer_letter: 'B', printIndex: 1, section: 'Geo' })
  })

  it('builds full exam JSON with versioned questions and choices', () => {
    const records = JSON.parse(buildFullExamJson([[sampleRow], [sampleRow]]))

    expect(records).toHaveLength(2)
    expect(records[0]).toMatchObject({
      version: 1,
      number: 1,
      printIndex: 1,
      question: 'Capital of France?',
      choice_A: 'Berlin',
      choice_B: 'Paris',
      choice_C: 'Rome',
      choice_D: 'Madrid',
      answer_letter: 'B',
      answer_index: 1,
      answer_text: 'Paris',
      section: 'Geo',
    })
    expect(records[1]).toMatchObject({ version: 2, number: 1, answer_letter: 'B', section: 'Geo' })
  })

  it('builds key and full exam json outputs', () => {
    const keyJson = JSON.parse(buildExamKeyJson([[sampleRow]]))
    const fullJson = JSON.parse(buildFullExamJson([[sampleRow]]))

    expect(keyJson).toEqual([
      {
        version: 1,
        number: 1,
        answer_letter: 'B',
        printIndex: 1,
        section: 'Geo',
      },
    ])
    expect(fullJson[0]).toMatchObject({
      version: 1,
      number: 1,
      question: 'Capital of France?',
      choice_B: 'Paris',
      answer_letter: 'B',
      answer_text: 'Paris',
      section: 'Geo',
    })
  })

  it('builds standalone version and answer-key HTML documents', () => {
    const examHtml = buildStandaloneExamHtml([sampleRow], options, 0, 3)
    const keyHtml = buildStandaloneAnswerKeyHtml([sampleRow], options, 0, 3)

    expect(examHtml).toContain('Version 1')
    expect(examHtml).not.toContain('Correct answers')
    expect(keyHtml).toContain('Version 1')
    expect(keyHtml).toContain('Answer key')
    expect(keyHtml).toContain('Correct answers')
  })

  it('merges the Score and Total Mark right-side area into one Score cell', () => {
    const html = buildStandaloneExamHtml([sampleRow], options, 0, 1)

    expect(html).toContain('<th rowspan="2">Score</th><td rowspan="2" dir="auto" class="sc score-big">/20</td>')
    expect(html).toContain('<tr><th>Course Code</th><td dir="auto">CG101</td></tr>')
    expect(html).not.toContain('<th>Total Mark</th>')
  })
})
