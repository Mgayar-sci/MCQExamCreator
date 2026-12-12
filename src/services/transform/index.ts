import { ANSWER_LETTERS } from '@/constants/exam'
import { validateRows } from '@/services/validate'
import type { QuestionRow } from '@/types/exam'

const KEEPPOS = /\b(all|none|both|neither)\b[^.]*\b(above|these|them|the)\b/i

type ChoiceItem = {
  l: (typeof ANSWER_LETTERS)[number]
  t: string
}

type QuestionWithChoices = Pick<
  QuestionRow,
  | 'answer_letter'
  | 'choice_A'
  | 'choice_B'
  | 'choice_C'
  | 'choice_D'
  | 'choice_E'
  | 'choice_F'
>

export function deriveAnswerFields(row: QuestionRow, base: number): QuestionRow {
  const letter = String(row.answer_letter || '').trim().toUpperCase()
  const index = ANSWER_LETTERS.indexOf(letter as (typeof ANSWER_LETTERS)[number])

  return {
    ...row,
    answer_letter: index >= 0 ? letter : '',
    answer_index: index >= 0 ? index + base : '',
    answer_text:
      index >= 0
        ? String(
            row[
              `choice_${letter}` as
                | 'choice_A'
                | 'choice_B'
                | 'choice_C'
                | 'choice_D'
                | 'choice_E'
                | 'choice_F'
            ] || '',
          )
        : '',
  }
}

export function removeDuplicateQuestions(rows: QuestionRow[]): QuestionRow[] {
  const duplicateRows = validateRows(rows).dupQ
  return rows.filter((_, index) => !duplicateRows.has(index))
}

export function removeDuplicateChoices(rows: QuestionRow[], base: number): QuestionRow[] {
  const duplicateRows = validateRows(rows).dupChoices

  return rows.map((row, rowIndex) => {
    if (!duplicateRows.has(rowIndex)) {
      return row
    }

    const seenChoices = new Map<string, number>()
    const choices: string[] = []
    const answerPosition = ANSWER_LETTERS.indexOf(row.answer_letter as (typeof ANSWER_LETTERS)[number])
    let mappedAnswerPosition = -1

    ANSWER_LETTERS.forEach((letter, choiceIndex) => {
      const choice = String(row[`choice_${letter}`] || '')
      const normalizedChoice = choice.toLowerCase().replace(/\s+/g, ' ').trim()
      if (!normalizedChoice) {
        return
      }

      let nextPosition = seenChoices.get(normalizedChoice)
      if (nextPosition === undefined) {
        nextPosition = choices.length
        seenChoices.set(normalizedChoice, nextPosition)
        choices.push(choice)
      }

      if (choiceIndex === answerPosition) {
        mappedAnswerPosition = nextPosition
      }
    })

    const next = { ...row }
    ANSWER_LETTERS.forEach((letter, index) => {
      next[`choice_${letter}`] = choices[index] || ''
    })
    next.answer_letter = mappedAnswerPosition >= 0 ? ANSWER_LETTERS[mappedAnswerPosition] : ''
    return deriveAnswerFields(next, base)
  })
}

export function renumberPrintIndices(rows: QuestionRow[]): QuestionRow[] {
  return rows.map((row, index) => ({ ...row, printIndex: index + 1 }))
}

export type PrintIndexMode = 'keep' | 'start' | 'continue'

export function applyPrintIndexMode(
  stagedRows: QuestionRow[],
  existingRows: QuestionRow[],
  mode: PrintIndexMode,
  startAt: number,
): QuestionRow[] {
  if (mode === 'keep') {
    return stagedRows
  }

  const firstIndex =
    mode === 'start'
      ? startAt
      : existingRows.reduce((highest, row) => Math.max(highest, Number(row.printIndex) || 0), 0) + 1

  return stagedRows.map((row, index) => ({ ...row, printIndex: firstIndex + index }))
}

export function closeChoiceGaps(rows: QuestionRow[], base: number): QuestionRow[] {
  return rows.map((row) => {
    const choices = ANSWER_LETTERS.map((letter) => String(row[`choice_${letter}`] || ''))
    const filledChoices = choices.filter((choice) => choice.trim())
    const answerPosition = ANSWER_LETTERS.indexOf(row.answer_letter as (typeof ANSWER_LETTERS)[number])
    const filledPosition = answerPosition >= 0 && choices[answerPosition].trim()
      ? choices.slice(0, answerPosition).filter((choice) => choice.trim()).length
      : -1
    const next = { ...row }

    ANSWER_LETTERS.forEach((letter, index) => {
      next[`choice_${letter}`] = filledChoices[index] || ''
    })

    next.answer_letter = filledPosition >= 0 ? ANSWER_LETTERS[filledPosition] : ''
    return deriveAnswerFields(next, base)
  })
}

export function countChoices(row: QuestionWithChoices): number {
  return ANSWER_LETTERS.filter((letter) => String(row[`choice_${letter}`]).trim()).length
}

export function isLockedChoiceOrder(row: QuestionWithChoices): boolean {
  return ANSWER_LETTERS.some((letter) => KEEPPOS.test(String(row[`choice_${letter}`] || '')))
}

export function remapChoices(
  row: QuestionRow,
  base: number,
  orderFn: (items: ChoiceItem[]) => ChoiceItem[],
): QuestionRow {
  const items = ANSWER_LETTERS.map((letter) => ({
    l: letter,
    t: String(row[`choice_${letter}`] || ''),
  })).filter((item) => item.t.trim())

  const ordered = orderFn(items)
  const next = { ...row }

  ANSWER_LETTERS.forEach((letter, i) => {
    next[`choice_${letter}`] = ordered[i] ? ordered[i].t : ''
  })

  const answerIndex = ordered.findIndex((item) => item.l === row.answer_letter)
  next.answer_letter = answerIndex >= 0 ? ANSWER_LETTERS[answerIndex] : row.answer_letter

  return deriveAnswerFields(next, base)
}

export function shuffleArray<T>(items: T[]): T[] {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

export function shuffleChoiceRows(
  rows: QuestionRow[],
  base: number,
  orderFn: <T>(items: T[]) => T[] = shuffleArray,
): { rows: QuestionRow[]; skipped: number } {
  let skipped = 0
  const shuffledRows = rows.map((row) => {
    if (isLockedChoiceOrder(row)) {
      skipped += 1
      return row
    }

    return remapChoices(row, base, orderFn)
  })

  return { rows: shuffledRows, skipped }
}

export function balanceAnswerLetters(rows: QuestionRow[], base: number): QuestionRow[] {
  const counts: Record<(typeof ANSWER_LETTERS)[number], number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
    F: 0,
  }

  rows.forEach((row) => {
    if (isLockedChoiceOrder(row) && counts[row.answer_letter as (typeof ANSWER_LETTERS)[number]] !== undefined) {
      counts[row.answer_letter as (typeof ANSWER_LETTERS)[number]] += 1
    }
  })

  const order = shuffleArray(rows.map((_, i) => i).filter((i) => !isLockedChoiceOrder(rows[i]))).sort(
    (a, b) => countChoices(rows[a]) - countChoices(rows[b]),
  )

  const nextRows = [...rows]

  order.forEach((index) => {
    const row = rows[index]
    const candidateLetters = ANSWER_LETTERS.slice(0, countChoices(row))
    const minCount = Math.min(...candidateLetters.map((letter) => counts[letter]))
    const target = shuffleArray(candidateLetters.filter((letter) => counts[letter] === minCount))[0]
    counts[target] += 1

    nextRows[index] = remapChoices(row, base, (items) => {
      const answer = items.find((item) => item.l === row.answer_letter)
      if (!answer) {
        return items
      }

      const rest = shuffleArray(items.filter((item) => item !== answer))
      const out: ChoiceItem[] = []
      let restIndex = 0
      for (let position = 0; position < items.length; position += 1) {
        out.push(ANSWER_LETTERS[position] === target ? answer : rest[restIndex++])
      }

      return out
    })
  })

  return nextRows
}
