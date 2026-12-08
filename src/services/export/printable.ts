import { ANSWER_LETTERS } from '@/constants/exam'
import type { QuestionRow } from '@/types/exam'

export type PrintableKeyMode = 'after' | 'none'

export type PrintableMetadata = {
  institution: string
  title: string
  course: string
  code: string
  department: string
  duration: string
  totalMark: string
  instructions: string
}

export type PrintableLayoutOptions = {
  twoColumn: boolean
  compactChoices: boolean
  showAnswerGrid: boolean
  answersPerRow: number
  showPerQuestionMark: boolean
  showSectionHeadings: boolean
  questionOrderShuffled: boolean
  keyMode: PrintableKeyMode
}

export type PrintableBuildOptions = {
  metadata: PrintableMetadata
  layout: PrintableLayoutOptions
}

const DEFAULT_INSTRUCTIONS =
  'Write your name and ID in the spaces provided.\nChoose the single best answer for each question.\nWrite the letter of your answer (A, B, C or D) in the answer table at the top of the first page.\nAnswers written outside the table will not be graded.\nMobile phones and other electronic devices are not allowed.'

const PRINT_CSS = `
@page{size:A4;margin:14mm 14mm 16mm;@bottom-center{content:counter(page) " / " counter(pages);font-size:10px;color:#666}}
*{box-sizing:border-box}
body{font:13.5px/1.5 Georgia,"Times New Roman","Noto Naskh Arabic",Tahoma,serif;color:#111;background:#fff;margin:0;padding:22px}
.pg{page-break-after:always;break-after:page}
.pg:last-child{page-break-after:auto;break-after:auto}
.top{position:relative;text-align:center;padding:0 0 10px;margin-bottom:12px;border-bottom:3px double #111}
.inst{font:600 12px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#444;margin:0 90px 4px}
h1{font-size:25px;line-height:1.2;margin:0 90px}
.tag{display:inline-block;margin-top:6px;padding:1px 14px;border:1px solid #111;border-radius:99px;font:bold 11px Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase}
.ver{position:absolute;top:0;inset-inline-end:0;background:#111;color:#fff;border-radius:6px;padding:5px 12px;font:bold 12px Arial,sans-serif;white-space:nowrap}
.info{width:100%;border-collapse:collapse;table-layout:fixed;margin:0 0 12px;border:1.5px solid #111}
.info th,.info td{border:1px solid #888;padding:6px 10px;vertical-align:middle;text-align:start}
.info th{width:19%;background:#efefef;font:bold 10.5px Arial,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#222}
.info td{width:31%;font:600 14px Arial,"Noto Naskh Arabic",Tahoma,sans-serif;height:32px}
.info td.w{height:38px}
.info td small{font-weight:400;color:#555;font-size:11px;margin-inline-start:6px}
.info td.sc{text-align:end;color:#555;font-weight:400}
.info th[rowspan="2"]{vertical-align:middle}
.info td.score-big{height:64px;text-align:right!important;font-size:20px;font-weight:700}
.box{border:1px solid #111;border-radius:4px;padding:6px 12px;margin:0 0 12px;font-size:12.5px}
.box b{font:bold 12px Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em}
.box ol{margin:4px 0 0;padding-inline-start:20px}
.sec{font:bold 11px Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;margin:0 0 3px}
.grid{width:100%;border-collapse:collapse;table-layout:fixed;margin:0 0 6px;text-align:center}
.grid th,.grid td{border:1px solid #111;font:bold 12px Arial,sans-serif;padding:0;height:26px}
.grid th{background:#eee;height:20px;font-size:11px}
.grid .e{border:none;background:none}
.qs{margin-top:12px}
.qs.two{display:grid;grid-template-columns:1fr 1fr;gap:12px 26px}
.qs.two h2{grid-column:1 / -1}
.q{margin:0 0 12px;break-inside:avoid}
.qt,.c{white-space:pre-wrap}
.qt b{margin-inline-end:2px}
.qt .qm{font:400 11px Arial,sans-serif;color:#555;margin-inline-start:6px}
.c{padding-inline-start:22px}
.cr{display:flex;flex-wrap:wrap;gap:2px 22px;padding-inline-start:22px}
h2{font:bold 13px Arial,sans-serif;margin:14px 0 8px;border-bottom:1px solid #777;column-span:all}
@media print{body{padding:0}}
`

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function questionChoices(row: QuestionRow): Array<{ letter: string; text: string }> {
  return ANSWER_LETTERS.map((letter) => ({
    letter,
    text: String(row[`choice_${letter}`]).trim(),
  })).filter((item) => item.text)
}

function answerGrid(rows: QuestionRow[], perRow: number, asKey: boolean): string {
  if (!rows.length) {
    return ''
  }

  const chunkSize = Math.max(1, perRow)
  const lines: string[] = []

  for (let start = 0; start < rows.length; start += chunkSize) {
    const part = rows.slice(start, start + chunkSize)
    const pad = chunkSize - part.length

    lines.push('<table class="grid"><tr>')
    lines.push(part.map((_, i) => `<th>${start + i + 1}</th>`).join(''))
    if (pad > 0) {
      lines.push('<th class="e"></th>'.repeat(pad))
    }
    lines.push('</tr><tr>')
    lines.push(part.map((row) => `<td>${asKey ? escapeHtml(row.answer_letter || '') : ''}</td>`).join(''))
    if (pad > 0) {
      lines.push('<td class="e"></td>'.repeat(pad))
    }
    lines.push('</tr></table>')
  }

  return lines.join('')
}

function infoRow(
  label1: string,
  value1: string,
  label2: string,
  value2: string,
  leftClass = '',
  rightClass = '',
): string {
  return `<tr><th>${label1}</th><td dir="auto" class="${leftClass}">${value1}</td><th>${label2}</th><td dir="auto" class="${rightClass}">${value2}</td></tr>`
}

function headerHtml(versionTitle: string, subtitle: string, options: PrintableBuildOptions): string {
  const { metadata } = options
  const score = metadata.totalMark ? `/${escapeHtml(metadata.totalMark)}` : ''

  return `<div class="top">${versionTitle ? `<div class="ver">${escapeHtml(versionTitle)}</div>` : ''}${metadata.institution.trim() ? `<div class="inst" dir="auto">${escapeHtml(metadata.institution)}</div>` : ''}<h1 dir="auto">${escapeHtml(metadata.title || 'Exam')}</h1>${subtitle ? `<div class="tag">${escapeHtml(subtitle)}</div>` : ''}</div>
<table class="info">
<tr><th>Course Title</th><td dir="auto">${escapeHtml(metadata.course)}</td><th rowspan="2">Score</th><td rowspan="2" dir="auto" class="sc score-big">${score}</td></tr>
<tr><th>Course Code</th><td dir="auto">${escapeHtml(metadata.code)}</td></tr>
${infoRow('Department', escapeHtml(metadata.department), 'Duration', escapeHtml(metadata.duration), '', '')}
${infoRow('Student’s Name', '', 'Student’s ID', '', 'w', 'w')}
</table>`
}

function instructionsHtml(instructions: string): string {
  const lines = (instructions.trim() || DEFAULT_INSTRUCTIONS)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  if (!lines.length) {
    return ''
  }

  return `<div class="box"><b>Instructions</b><ol>${lines.map((line) => `<li dir="auto">${escapeHtml(line)}</li>`).join('')}</ol></div>`
}

function questionsHtml(rows: QuestionRow[], options: PrintableLayoutOptions, perQuestionMarkLabel: string): string {
  const lines: string[] = []
  const sectionState = { last: '' }

  rows.forEach((row, i) => {
    const section = String(row.section || '')
    if (options.showSectionHeadings && section && section !== sectionState.last) {
      sectionState.last = section
      lines.push(`<h2 dir="auto">${escapeHtml(section)}</h2>`)
    }

    const choices = questionChoices(row)
    const compact =
      options.compactChoices && choices.length > 0 && choices.every((choice) => choice.text.length <= 24)

    lines.push('<div class="q">')
    const markHtml = perQuestionMarkLabel ? `<small class="qm">(${escapeHtml(perQuestionMarkLabel)})</small>` : ''
    lines.push(`<div class="qt" dir="auto"><b>${i + 1}.</b> ${escapeHtml(row.question)}${markHtml}</div>`)

    if (compact) {
      lines.push(
        `<div class="cr" dir="auto">${choices
          .map((choice) => `<span>${choice.letter}. ${escapeHtml(choice.text)}</span>`)
          .join('')}</div>`,
      )
    } else {
      choices.forEach((choice) => {
        lines.push(`<div class="c" dir="auto">${choice.letter}. ${escapeHtml(choice.text)}</div>`)
      })
    }

    lines.push('</div>')
  })

  return `<div class="qs${options.twoColumn ? ' two' : ''}">${lines.join('')}</div>`
}

export function buildPrintableExamHtml(exams: QuestionRow[][], options: PrintableBuildOptions): string {
  const pages = exams
    .map((rows, i) => {
      const versionTitle = exams.length > 1 ? `Version ${i + 1}` : 'Exam'
      const body: string[] = []

      body.push(`<section class="pg">`)
      body.push(headerHtml(versionTitle, '', options))
      body.push(instructionsHtml(options.metadata.instructions))
      if (options.layout.showAnswerGrid) {
        body.push('<div class="sec">Answer sheet — write the letter of your answer under the question number</div>')
        body.push(answerGrid(rows, options.layout.answersPerRow, false))
      }
      const total = Number(options.metadata.totalMark)
      const perQuestionMarkLabel =
        options.layout.showPerQuestionMark && total > 0 && rows.length > 0
          ? `${+(total / rows.length).toFixed(2)} mark`
          : ''
      body.push(questionsHtml(rows, options.layout, perQuestionMarkLabel))
      body.push('</section>')

      if (options.layout.keyMode === 'after') {
        body.push('<section class="pg">')
        body.push(headerHtml(versionTitle, 'Answer key', options))
        body.push('<div class="sec">Correct answers</div>')
        body.push(answerGrid(rows, options.layout.answersPerRow, true))
        body.push('</section>')
      }

      return body.join('')
    })
    .join('')

  return `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeHtml(options.metadata.title || 'Exam')}</title><style>${PRINT_CSS}</style></head><body>${pages}</body></html>`
}

export function buildExamKeyCsv(exams: QuestionRow[][]): string {
  if (!exams.length) {
    return ''
  }

  const lines = ['version,number,answer_letter,printIndex,section']
  exams.forEach((exam, versionIndex) => {
    exam.forEach((row, questionIndex) => {
      lines.push(
        [
          versionIndex + 1,
          questionIndex + 1,
          row.answer_letter,
          row.printIndex,
          `"${String(row.section || '').replace(/"/g, '""')}"`,
        ].join(','),
      )
    })
  })

  return lines.join('\n')
}

function escapeExamCsvValue(value: unknown): string {
  const text = String(value ?? '')
  return text.includes(',') ||/["\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function buildFullExamCsv(exams: QuestionRow[][]): string {
  if (!exams.length) {
    return ''
  }

  const hasChoiceE = exams.some((exam) => exam.some((row) => String(row.choice_E || '').trim()))
  const hasChoiceF = exams.some((exam) => exam.some((row) => String(row.choice_F || '').trim()))
  const columns = [
    'version',
    'number',
    'printIndex',
    'question',
    'choice_A',
    'choice_B',
    'choice_C',
    'choice_D',
    ...(hasChoiceE ? ['choice_E'] : []),
    ...(hasChoiceF ? ['choice_F'] : []),
    'answer_letter',
    'answer_index',
    'answer_text',
    'section',
  ]

  const lines = [columns.join(',')]
  exams.forEach((exam, versionIndex) => {
    exam.forEach((row, questionIndex) => {
      const values: Record<string, unknown> = {
        version: versionIndex + 1,
        number: questionIndex + 1,
        printIndex: row.printIndex,
        question: row.question,
        choice_A: row.choice_A,
        choice_B: row.choice_B,
        choice_C: row.choice_C,
        choice_D: row.choice_D,
        choice_E: row.choice_E,
        choice_F: row.choice_F,
        answer_letter: row.answer_letter,
        answer_index: row.answer_index,
        answer_text: row.answer_text,
        section: row.section,
      }
      lines.push(columns.map((column) => escapeExamCsvValue(values[column])).join(','))
    })
  })

  return lines.join('\n')
}

export function buildExamKeyJson(exams: QuestionRow[][]): string {
  if (!exams.length) {
    return '[]'
  }

  const records = exams.flatMap((exam, versionIndex) =>
    exam.map((row, questionIndex) => ({
      version: versionIndex + 1,
      number: questionIndex + 1,
      answer_letter: row.answer_letter,
      printIndex: row.printIndex,
      section: row.section,
    })),
  )

  return JSON.stringify(records, null, 2)
}

export function buildFullExamJson(exams: QuestionRow[][]): string {
  if (!exams.length) {
    return '[]'
  }

  const records = exams.flatMap((exam, versionIndex) =>
    exam.map((row, questionIndex) => ({
      version: versionIndex + 1,
      number: questionIndex + 1,
      printIndex: row.printIndex,
      question: row.question,
      choice_A: row.choice_A,
      choice_B: row.choice_B,
      choice_C: row.choice_C,
      choice_D: row.choice_D,
      choice_E: row.choice_E,
      choice_F: row.choice_F,
      answer_letter: row.answer_letter,
      answer_index: row.answer_index,
      answer_text: row.answer_text,
      section: row.section,
    })),
  )

  return JSON.stringify(records, null, 2)
}

export function buildStandaloneExamHtml(
  rows: QuestionRow[],
  options: PrintableBuildOptions,
  versionIndex: number,
  versionCount: number,
): string {
  const versionTitle = versionCount > 1 ? `Version ${versionIndex + 1}` : 'Exam'
  const body: string[] = ['<section class="pg">']
  body.push(headerHtml(versionTitle, '', options))
  body.push(instructionsHtml(options.metadata.instructions))
  if (options.layout.showAnswerGrid) {
    body.push('<div class="sec">Answer sheet — write the letter of your answer under the question number</div>')
    body.push(answerGrid(rows, options.layout.answersPerRow, false))
  }
  const total = Number(options.metadata.totalMark)
  const perQuestionMarkLabel =
    options.layout.showPerQuestionMark && total > 0 && rows.length > 0
      ? `${+(total / rows.length).toFixed(2)} mark`
      : ''
  body.push(questionsHtml(rows, options.layout, perQuestionMarkLabel))
  body.push('</section>')

  return `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeHtml(options.metadata.title || 'Exam')} - ${escapeHtml(versionTitle)}</title><style>${PRINT_CSS}</style></head><body>${body.join('')}</body></html>`
}

export function buildStandaloneAnswerKeyHtml(
  rows: QuestionRow[],
  options: PrintableBuildOptions,
  versionIndex: number,
  versionCount: number,
): string {
  const versionTitle = versionCount > 1 ? `Version ${versionIndex + 1}` : 'Exam'
  const body = [
    '<section class="pg">',
    headerHtml(versionTitle, 'Answer key', options),
    '<div class="sec">Correct answers</div>',
    answerGrid(rows, options.layout.answersPerRow, true),
    '</section>',
  ]

  return `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeHtml(options.metadata.title || 'Exam')} - ${escapeHtml(versionTitle)} Answer key</title><style>${PRINT_CSS}</style></head><body>${body.join('')}</body></html>`
}
