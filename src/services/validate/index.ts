import type { QuestionRow } from '@/types/exam'
import { ANSWER_LETTERS } from '@/constants/exam'
import type { AnswerLetter } from '@/types/exam'

export type ValidationIssue = {
  kind: 'err' | 'warn' | 'info'
  msg: string
  row: number
}

export type ValidationResult = {
  issues: ValidationIssue[]
  dupQ: Set<number>
  dupChoices: Map<number, Set<AnswerLetter>>
  gap: boolean
  dupIdx: boolean
}

function normalizeText(value: string | null | undefined): string {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function validateRows(rows: QuestionRow[]): ValidationResult {
  const issues: ValidationIssue[] = []
  const dupQ = new Set<number>()
  const dupChoices = new Map<number, Set<AnswerLetter>>()
  const seenQ: Record<string, number> = {}
  const seenIdx: Record<string, number> = {}
  let gap = false
  let dupIdx = false

  rows.forEach((row, i) => {
    const rowNo = i + 1
    const add = (kind: ValidationIssue['kind'], msg: string) => {
      issues.push({ row: rowNo, kind, msg })
    }

    const choices = ANSWER_LETTERS.map((letter) => String(row[`choice_${letter}`] || '').trim())
    const count = choices.filter(Boolean).length

    if (!String(row.question).trim()) {
      add('err', 'empty question')
    }

    if (count < 2) {
      add('err', 'fewer than 2 choices')
    } else if (count < 4) {
      add('info', `only ${count} choices`)
    }

    const lastFilled = choices.reduce((memo, choice, idx) => (choice ? idx : memo), -1)
    if (choices.slice(0, lastFilled).some((choice) => !choice)) {
      gap = true
      add('warn', 'blank choice before a filled one')
    }

    const seenChoices = new Map<string, AnswerLetter>()
    const duplicateLetters = new Set<AnswerLetter>()
    ANSWER_LETTERS.forEach((letter, choiceIndex) => {
      const choice = choices[choiceIndex]
      const normalizedChoice = normalizeText(choice)
      if (!normalizedChoice) {
        return
      }

      const previousLetter = seenChoices.get(normalizedChoice)
      if (previousLetter) {
        duplicateLetters.add(previousLetter)
        duplicateLetters.add(letter)
      } else {
        seenChoices.set(normalizedChoice, letter)
      }
    })

    if (duplicateLetters.size > 0) {
      dupChoices.set(i, duplicateLetters)
      add('warn', 'duplicate choices')
    }

    const answerIndex = ANSWER_LETTERS.indexOf(row.answer_letter as (typeof ANSWER_LETTERS)[number])
    if (answerIndex < 0) {
      add('err', 'no valid answer letter')
    } else if (!choices[answerIndex]) {
      add('err', `answer ${row.answer_letter} points to a blank choice`)
    }

    const normalizedQuestion = normalizeText(row.question)
    if (normalizedQuestion) {
      if (seenQ[normalizedQuestion] !== undefined) {
        dupQ.add(i)
        add('warn', `same question as row ${seenQ[normalizedQuestion] + 1}`)
      } else {
        seenQ[normalizedQuestion] = i
      }
    }

    const printIndex = String(row.printIndex)
    if (seenIdx[printIndex] !== undefined) {
      dupIdx = true
    } else {
      seenIdx[printIndex] = i
    }
  })

  const rank: Record<ValidationIssue['kind'], number> = {
    err: 0,
    warn: 1,
    info: 2,
  }

  issues.sort((a, b) => rank[a.kind] - rank[b.kind])
  return { issues, dupQ, dupChoices, gap, dupIdx }
}
