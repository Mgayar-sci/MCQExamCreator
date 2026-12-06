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
  keyMode: PrintableKeyMode
}

export type PrintableBuildOptions = {
  metadata: PrintableMetadata
  layout: PrintableLayoutOptions
}

const DEFAULT_INSTRUCTIONS =
  'Write your name and ID in the spaces provided.\nChoose the single best answer for each question.\nWrite the letter of your answer in the answer table at the top of the first page.'

const PRINT_CSS = `
*{box-sizing:border-box}
body{font-family:Arial,sans-serif;margin:0;color:#111;background:#fff}
.page{width:210mm;min-height:297mm;margin:0 auto;padding:10mm 12mm;page-break-after:always}
.head h1{margin:0 0 4px;font-size:20px}
.meta{font-size:12px;margin:2px 0}
.meta-row{display:flex;flex-wrap:wrap;gap:12px;margin:4px 0 8px}
.blank{border-bottom:1px solid #444;min-width:120px;display:inline-block;height:14px}
.inst{white-space:pre-line;font-size:12px;margin:6px 0 8px}
.tbl{width:100%;border-collapse:collapse;font-size:12px;margin:8px 0}
.tbl td,.tbl th{border:1px solid #999;padding:4px 6px;text-align:center}
.tbl .qcol{text-align:left}
.inst-list{white-space:pre-line;font-size:11px;margin:8px 0}
.sec{font-weight:bold;font-size:12px;margin:8px 0 4px}
.qs{display:grid;grid-template-columns:1fr;gap:8px}
.qs.two{grid-template-columns:1fr 1fr;gap:10px}
.q{break-inside:avoid;border:1px solid #ddd;border-radius:4px;padding:6px}
.qt{font-size:13px;margin:0 0 4px;line-height:1.35}
.c{font-size:12px;line-height:1.35}
.cr{display:flex;gap:10px;flex-wrap:wrap;font-size:12px}
.k{font-size:12px}
@media print{body{margin:0}.page{margin:0;width:auto;min-height:auto;page-break-after:always}}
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

  const lines: string[] = []
  lines.push('<table class="tbl">')
  lines.push('<thead><tr><th>#</th><th>Answer</th></tr></thead>')
  lines.push('<tbody>')

  rows.forEach((row, i) => {
    const answer = asKey ? String(row.answer_letter || '') : ''
    lines.push(`<tr><td>${i + 1}</td><td class="k">${escapeHtml(answer)}</td></tr>`)
  })

  lines.push('</tbody></table>')

  if (perRow > 0) {
    lines.push(`<div class="meta">Answer table columns: ${perRow}</div>`)
  }

  return lines.join('')
}

function headerHtml(versionTitle: string, count: number, metadata: PrintableMetadata): string {
  const instructions = metadata.instructions.trim() || DEFAULT_INSTRUCTIONS
  const parts: string[] = []
  parts.push('<div class="head">')
  parts.push(`<h1 dir="auto">${escapeHtml(metadata.title || 'Exam')}</h1>`)
  if (metadata.institution.trim()) {
    parts.push(`<div class="inst" dir="auto">${escapeHtml(metadata.institution)}</div>`)
  }

  parts.push('<div class="meta-row">')
  parts.push(`<div class="meta">Course: <span class="blank">${escapeHtml(metadata.course)}</span></div>`)
  parts.push(`<div class="meta">Code: <span class="blank">${escapeHtml(metadata.code)}</span></div>`)
  parts.push(`<div class="meta">Department: <span class="blank">${escapeHtml(metadata.department)}</span></div>`)
  parts.push(`<div class="meta">Duration: <span class="blank">${escapeHtml(metadata.duration)}</span></div>`)
  parts.push(`<div class="meta">Total: <span class="blank">${escapeHtml(metadata.totalMark)}</span></div>`)
  parts.push('</div>')

  parts.push('<div class="meta-row">')
  parts.push('<div class="meta">Student Name: <span class="blank"></span></div>')
  parts.push('<div class="meta">Student ID: <span class="blank"></span></div>')
  parts.push('</div>')

  parts.push(`<div class="meta">${escapeHtml(versionTitle)} | Questions: ${count}</div>`)
  parts.push(`<div class="inst-list" dir="auto">${escapeHtml(instructions)}</div>`)
  parts.push('</div>')
  return parts.join('')
}

function questionsHtml(rows: QuestionRow[], options: PrintableLayoutOptions): string {
  const lines: string[] = []
  const sectionState = { last: '' }

  rows.forEach((row, i) => {
    const section = String(row.section || '')
    if (options.showSectionHeadings && section && section !== sectionState.last) {
      sectionState.last = section
      lines.push(`<div class="sec" dir="auto">${escapeHtml(section)}</div>`)
    }

    const choices = questionChoices(row)
    const compact =
      options.compactChoices && choices.length > 0 && choices.every((choice) => choice.text.length <= 24)
    const markText = options.showPerQuestionMark ? ' (1 mark)' : ''

    lines.push('<div class="q">')
    lines.push(
      `<div class="qt" dir="auto"><b>${i + 1}.</b> ${escapeHtml(row.question)}${escapeHtml(markText)}</div>`,
    )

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

      body.push(`<section class="page">`)
      body.push(headerHtml(versionTitle, rows.length, options.metadata))
      if (options.layout.showAnswerGrid) {
        body.push('<div class="sec">Answer table</div>')
        body.push(answerGrid(rows, options.layout.answersPerRow, false))
      }
      body.push(questionsHtml(rows, options.layout))
      body.push('</section>')

      if (options.layout.keyMode === 'after') {
        body.push('<section class="page">')
        body.push(headerHtml(`${versionTitle} - Answer key`, rows.length, options.metadata))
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
