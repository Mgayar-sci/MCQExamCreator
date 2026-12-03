import { ANSWER_LETTERS } from '@/constants/exam'
import type { QuestionRow } from '@/types/exam'

export type ParseResult = {
  out: QuestionRow[]
  warns: string[]
}

const HEAD = ['printIndex', 'question', 'choice_A', 'choice_B', 'choice_C', 'choice_D'] as const
const TAIL = ['answer_letter', 'answer_index', 'answer_text', 'section'] as const
const ALL_COLUMNS = [...HEAD, 'choice_E', 'choice_F', ...TAIL] as const

const MARK = /^\(?([a-f])[.)]$/i
const INLINE = /^\(?([a-f])[.)]\s+([\s\S]+)$/i
const QNUM = /^(?:q\.?\s*)?(\d+)[.):]?$/i

const P_ANS =
  /^(?:correct\s+answer|right\s+answer|answer|ans|key|الإجابة الصحيحة|الإجابة|الاجابة|الجواب)\s*[:：=)-]\s*(.*)$/i
const P_KEY = /^\s*(?:answers?(?:\s*key)?|answer\s*sheet|key)\s*[:：]?\s*$/i
const P_QN = /^(?:q(?:uestion)?\.?\s*)?(\d+)\s*(?:[.):](?!\d)|-(?=\s))\s*/i
const P_LET = /^[*✓✔]*\s*\(?([A-Fa-fأابجدهو])\s*(?:[.):-]|،)\s*(.*)$/
const P_NUM = /^[*✓✔]*\s*\(?([1-6])\s*(?:[.):](?!\d)|-(?=\s))\s*(.*)$/
const P_CORR = /^\s*[*✓✔]+\s*|\s*[*✓✔]+\s*$|\s*\((?:correct|صحيح)\)\s*$/i
const ARABIC_TO_LATIN: Record<string, string> = {
  أ: 'A',
  ا: 'A',
  ب: 'B',
  ج: 'C',
  د: 'D',
  ه: 'E',
  و: 'F',
}

export type ParseSourceMode = 'excel' | 'text' | 'notebook' | 'import'

export type ParseOptions = {
  section: string
  base: number
  keep: boolean
}

type MaybeValue = string | number

type RawChoiceMap = Partial<Record<(typeof ANSWER_LETTERS)[number], string>>

type RawRowInput = {
  printIndex: MaybeValue
  question?: string
  section?: string
  letter?: string
  ch?: RawChoiceMap
}

type MutableQuestion = Record<string, string>

function parseTSV(text: string, delimiter = '\t'): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  let started = false

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]

    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          quoted = false
        }
      } else {
        field += ch
      }
      continue
    }

    if (ch === '"' && !started && field === '') {
      quoted = true
      started = true
    } else if (ch === delimiter) {
      row.push(field)
      field = ''
      started = false
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i += 1
      }
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      started = false
    } else {
      field += ch
      started = true
    }
  }

  if (field !== '' || row.length) {
    row.push(field)
    rows.push(row)
  }

  return rows
}

function makeCleaner(keepLineBreaks: boolean) {
  return (value: string | null | undefined): string => {
    const normalized = (value || '').replace(/\r/g, '')
    if (!keepLineBreaks) {
      return normalized.replace(/\s+/g, ' ').trim()
    }

    return normalized
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .filter(Boolean)
      .join('\n')
  }
}

function normalizeText(value: string | null | undefined): string {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function derive(row: QuestionRow, base: number): QuestionRow {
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

function makeRow(payload: RawRowInput): QuestionRow {
  const row: QuestionRow = {
    printIndex: payload.printIndex,
    question: payload.question || '',
    section: payload.section || '',
    answer_letter: payload.letter || '',
    answer_index: '',
    answer_text: '',
    choice_A: '',
    choice_B: '',
    choice_C: '',
    choice_D: '',
    choice_E: '',
    choice_F: '',
  }

  for (const letter of ANSWER_LETTERS) {
    row[`choice_${letter}`] = payload.ch?.[letter] || ''
  }

  return row
}

function mapAnswerLetter(letter: string): string {
  return ARABIC_TO_LATIN[letter] || letter.toUpperCase()
}

export function parseExcelLikeInput(
  raw: string,
  options: ParseOptions,
): ParseResult {
  const { section, base, keep } = options
  const cleanKeep = makeCleaner(keep)
  const cleanCompact = makeCleaner(false)
  const rows = parseTSV(raw)
  const warns: string[] = []

  type Item = {
    idx: number
    question: string
    ch: RawChoiceMap
    tail: string[]
  }

  const items: Item[] = []
  let current: Item | null = null

  for (const cells of rows) {
    const m0 = cleanCompact(cells[0]).match(QNUM)
    const isQuestion = Boolean(m0)
    if (isQuestion && m0) {
      current = {
        idx: Number(m0[1]),
        question: cleanKeep(cells[1]),
        ch: {},
        tail: cells.slice(2).map(cleanCompact),
      }
      items.push(current)
    }

    if (!current) {
      continue
    }

    for (let j = isQuestion ? 2 : 0; j < cells.length; j += 1) {
      const value = cleanCompact(cells[j])
      const marker = value.match(MARK)
      const inline = !marker ? value.match(INLINE) : null

      if (inline) {
        current.ch[inline[1].toUpperCase() as (typeof ANSWER_LETTERS)[number]] = cleanKeep(cells[j]).replace(
          /^\(?[a-fA-F][.)]\s*/,
          '',
        )
        continue
      }

      if (!marker) {
        continue
      }

      let k = j + 1
      while (k < cells.length && cleanCompact(cells[k]) === '') {
        k += 1
      }

      if (k < cells.length && !MARK.test(cleanCompact(cells[k]))) {
        current.ch[marker[1].toUpperCase() as (typeof ANSWER_LETTERS)[number]] = cleanKeep(cells[k])
      }
    }
  }

  const out = items.map((item, index) => {
    let letter = ''

    for (const tailValue of [...item.tail].reverse()) {
      if (!tailValue) {
        continue
      }
      if (/^[a-f]$/i.test(tailValue)) {
        letter = tailValue.toUpperCase()
        break
      }
      if (/^[1-6]$/.test(tailValue) && item.ch[ANSWER_LETTERS[Number(tailValue) - 1]]) {
        letter = ANSWER_LETTERS[Number(tailValue) - 1]
        break
      }
      const hit = ANSWER_LETTERS.find(
        (candidate) => item.ch[candidate] && normalizeText(item.ch[candidate]) === normalizeText(tailValue),
      )
      if (hit) {
        letter = hit
        break
      }
    }

    const count = Object.keys(item.ch).length
    const label = `Row ${index + 1} (Q${item.idx})`
    if (count < 2) {
      warns.push(`${label}: fewer than 2 choices found`)
    }

    if (!letter) {
      warns.push(`${label}: no answer found`)
    } else if (item.ch[letter as (typeof ANSWER_LETTERS)[number]] === undefined) {
      warns.push(`${label}: answer ${letter} has no choice`)
    }

    return derive(
      makeRow({
        printIndex: item.idx,
        question: item.question,
        ch: item.ch,
        letter,
        section,
      }),
      base,
    )
  })

  return { out, warns }
}

export function parseImportInput(raw: string, options: Omit<ParseOptions, 'keep'>): ParseResult {
  const { section, base } = options
  const text = raw.replace(/^\uFEFF/, '').trim()
  const warns: string[] = []

  if (!text) {
    return { out: [], warns: [] }
  }

  const records: Array<Record<string, unknown>> =
    text[0] === '[' || text[0] === '{'
      ? (() => {
          let parsed: unknown
          try {
            parsed = JSON.parse(text)
          } catch (error) {
            const message = error instanceof Error ? error.message : 'unknown'
            warns.push(`Invalid JSON: ${message}`)
            return []
          }

          if (!Array.isArray(parsed)) {
            const nested = Object.values(parsed as Record<string, unknown>).find((value) => Array.isArray(value))
            parsed = Array.isArray(nested) ? nested : []
          }

          return (parsed as unknown[]).filter(
            (row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object',
          )
        })()
      : (() => {
          const first = text.split('\n')[0]
          const delimiter = ([',', ';', '\t'] as const)
            .map((candidate) => [candidate, first.split(candidate).length] as const)
            .sort((a, b) => b[1] - a[1])[0][0]

          const rows = parseTSV(text, delimiter).filter((row) => row.some((cell) => cell.trim() !== ''))
          if (!rows.length) {
            return []
          }

          const headers = rows[0].map((header) => header.trim().toLowerCase())
          if (!headers.includes('question')) {
            warns.push('No “question” header found in the first row.')
          }

          return rows.slice(1).map((row) => {
            const next: Record<string, unknown> = {}
            headers.forEach((header, i) => {
              next[header] = row[i]
            })
            return next
          })
        })()

  const toNumber = (value: string): string | number =>
    value !== '' && !Number.isNaN(Number(value)) ? Number(value) : value

  const out = records.map((record, i) => {
    const normalized: Record<string, unknown> = {}
    Object.keys(record).forEach((key) => {
      normalized[key.trim().toLowerCase()] = record[key]
    })

    const row = {} as MutableQuestion
    for (const col of ALL_COLUMNS) {
      const value = normalized[col.toLowerCase()]
      row[col] = value == null ? '' : String(value).trim()
    }

    const nextRow: QuestionRow = {
      printIndex: row.printIndex === '' ? i + 1 : toNumber(row.printIndex),
      question: row.question,
      choice_A: row.choice_A,
      choice_B: row.choice_B,
      choice_C: row.choice_C,
      choice_D: row.choice_D,
      choice_E: row.choice_E,
      choice_F: row.choice_F,
      answer_letter: row.answer_letter.toUpperCase(),
      answer_index: row.answer_index,
      answer_text: row.answer_text,
      section: row.section || section,
    }

    if (
      !nextRow.answer_letter &&
      nextRow.answer_index !== '' &&
      ANSWER_LETTERS[Number(nextRow.answer_index) - base]
    ) {
      nextRow.answer_letter = ANSWER_LETTERS[Number(nextRow.answer_index) - base]
    }

    if (!nextRow.answer_letter && nextRow.answer_text) {
      nextRow.answer_letter =
        ANSWER_LETTERS.find(
          (letter) => normalizeText(nextRow[`choice_${letter}`]) === normalizeText(nextRow.answer_text),
        ) || ''
    }

    if (!nextRow.question) {
      warns.push(`Row ${i + 1}: empty question`)
    }
    if (!nextRow.answer_letter) {
      warns.push(`Row ${i + 1}: no answer found`)
    }

    return derive(nextRow, base)
  })

  return { out, warns }
}

export function parsePlainTextInput(raw: string, options: ParseOptions): ParseResult {
  const { section, base, keep } = options
  let lines = raw
    .replace(/\r/g, '')
    .replace(/^\uFEFF/, '')
    .split('\n')
    .map((line) => line.trim())

  const keyMap: Record<number, string> = {}
  const warns: string[] = []
  const keyStart = lines.findIndex((line) => P_KEY.test(line))

  if (keyStart >= 0) {
    const rest = lines.slice(keyStart + 1).join(' ')
    for (const match of rest.matchAll(/(\d+)\s*[-.):=]?\s*\(?([A-Fa-f])\b/g)) {
      keyMap[Number(match[1])] = match[2].toUpperCase()
    }
    lines = lines.slice(0, keyStart)
  }

  const blocks: string[][] = []
  let currentBlock: string[] = []
  lines.forEach((line) => {
    if (line === '') {
      if (currentBlock.length) {
        blocks.push(currentBlock)
        currentBlock = []
      }
    } else {
      currentBlock.push(line)
    }
  })
  if (currentBlock.length) {
    blocks.push(currentBlock)
  }

  const split: string[][] = []
  blocks.forEach((block) => {
    const parts: string[][] = []
    let chunk: string[] = []

    block.forEach((line, i) => {
      chunk.push(line)
      if (P_ANS.test(line) && i < block.length - 1) {
        parts.push(chunk)
        chunk = []
      }
    })

    if (chunk.length) {
      parts.push(chunk)
    }

    parts.forEach((part) => {
      const hasLetteredChoice = part.slice(1).some((line) => P_LET.test(line))
      if (!hasLetteredChoice) {
        split.push(part)
        return
      }

      let segment: string[] = []
      part.forEach((line, i) => {
        if (i > 0 && P_QN.test(line) && !P_LET.test(line) && segment.some((x) => P_LET.test(x))) {
          split.push(segment)
          segment = []
        }
        segment.push(line)
      })

      if (segment.length) {
        split.push(segment)
      }
    })
  })

  const merged: string[][] = []
  split.forEach((block) => {
    const prev = merged[merged.length - 1]
    const choicesOnly = P_LET.test(block[0]) && mapAnswerLetter(block[0].match(P_LET)![1]) === 'A'
    const prevQuestionOnly =
      Boolean(prev) &&
      !prev.slice(1).some((line) => P_LET.test(line)) &&
      !prev.some((line) => P_ANS.test(line)) &&
      prev.length <= 2

    if (choicesOnly && prevQuestionOnly) {
      prev.push(...block)
    } else {
      merged.push([...block])
    }
  })

  const out: QuestionRow[] = []
  merged.forEach((block, n) => {
    const lines2 = [...block]
    let ans: string | null = null
    const ansIndex = lines2.findIndex((line) => P_ANS.test(line))
    if (ansIndex >= 0) {
      ans = lines2[ansIndex].match(P_ANS)?.[1]?.trim() || null
      lines2.splice(ansIndex, 1)
    }

    const qm = lines2[0].match(P_QN)
    const questionNumber = qm ? Number(qm[1]) : null
    let questionText = qm ? lines2[0].slice(qm[0].length) : lines2[0]
    let rest = lines2.slice(1)

    rest = rest.flatMap((line) =>
      P_LET.test(line) && /\s\(?[B-Fb-f]\s*[.)]/.test(line)
        ? line.split(/\s+(?=\(?[A-Fa-f][.)])/)
        : [line],
    )

    const letteredCount = rest.filter((line) => P_LET.test(line)).length
    const numberedCount = rest.filter((line) => P_NUM.test(line)).length
    const ch: RawChoiceMap = {}
    let correct = ''

    const put = (letter: (typeof ANSWER_LETTERS)[number], text: string) => {
      const marked = text.match(P_CORR)
      const cleaned = text.replace(P_CORR, '').trim()
      if (marked && !correct) {
        correct = letter
      }
      ch[letter] = cleaned
    }

    if (letteredCount >= 2 || (letteredCount >= 1 && numberedCount === 0 && rest.length >= 1 && P_LET.test(rest[0]))) {
      let last: (typeof ANSWER_LETTERS)[number] | null = null
      rest.forEach((line) => {
        const match = line.match(P_LET)
        if (match) {
          let k = mapAnswerLetter(match[1]) as (typeof ANSWER_LETTERS)[number]
          if (ch[k] !== undefined) {
            k = ANSWER_LETTERS.find((candidate) => ch[candidate] === undefined) || k
          }
          put(k, (/^[*✓✔]/.test(line) ? '*' : '') + match[2].trim())
          last = k
        } else if (last) {
          ch[last] = `${ch[last]} ${line}`.trim()
        } else {
          questionText += `${keep ? '\n' : ' '}${line}`
        }
      })
    } else if (numberedCount >= 2) {
      let last: (typeof ANSWER_LETTERS)[number] | null = null
      rest.forEach((line) => {
        const match = line.match(P_NUM)
        if (match) {
          last = ANSWER_LETTERS[Number(match[1]) - 1]
          put(last, (/^[*✓✔]/.test(line) ? '*' : '') + match[2].trim())
        } else if (last) {
          ch[last] = `${ch[last]} ${line}`.trim()
        } else {
          questionText += `${keep ? '\n' : ' '}${line}`
        }
      })
    } else {
      rest.slice(0, 6).forEach((line, i) => put(ANSWER_LETTERS[i], line))
      if (rest.length > 6) {
        warns.push(
          `Row ${n + 1}: ${rest.length} lines after the question — separate questions with a blank line`,
        )
      }
    }

    let letter = correct
    if (!letter && ans) {
      const answerCandidate = ans.replace(/^["“]|["”]$/g, '').trim()
      const match = answerCandidate.match(/^\(?([A-Fa-fأابجدهو])(?:\s*[.):]\s*.*|\s*)$/)
      if (match && ch[mapAnswerLetter(match[1]) as (typeof ANSWER_LETTERS)[number]] !== undefined) {
        letter = mapAnswerLetter(match[1])
      } else if (/^[1-6]$/.test(answerCandidate) && ch[ANSWER_LETTERS[Number(answerCandidate) - 1]] !== undefined) {
        letter = ANSWER_LETTERS[Number(answerCandidate) - 1]
      } else {
        const nv = normalizeText(answerCandidate)
        letter =
          ANSWER_LETTERS.find((candidate) => ch[candidate] && normalizeText(ch[candidate]) === nv) ||
          ANSWER_LETTERS.find(
            (candidate) =>
              ch[candidate] &&
              nv.length > 2 &&
              (normalizeText(ch[candidate]).includes(nv) || nv.includes(normalizeText(ch[candidate]))),
          ) ||
          ''
      }
    }

    const printIndex = questionNumber ?? n + 1
    if (!letter && (keyMap[printIndex] || keyMap[n + 1])) {
      letter = keyMap[printIndex] || keyMap[n + 1]
    }

    const label = `Row ${n + 1}${questionNumber ? ` (Q${questionNumber})` : ''}`
    if (Object.keys(ch).length < 2) {
      warns.push(`${label}: fewer than 2 choices found`)
    }
    if (!letter) {
      warns.push(`${label}: no answer found`)
    } else if (!ch[letter as (typeof ANSWER_LETTERS)[number]]) {
      warns.push(`${label}: answer ${letter} has no choice`)
    }

    out.push(
      derive(
        makeRow({
          printIndex,
          question: questionText.trim(),
          ch,
          letter,
          section,
        }),
        base,
      ),
    )
  })

  return { out, warns }
}

export function parseNotebookInput(raw: string, options: ParseOptions): ParseResult {
  const { keep } = options
  const lines = raw
    .replace(/\r/g, '')
    .replace(/^\uFEFF/, '')
    .split('\n')
    .map((line) => line.trim())

  type NotebookBlock = {
    q: string[]
    ch: string[]
    ans: string | null
  }

  const allQuestions: NotebookBlock[] = []
  const fresh = (): NotebookBlock => ({ q: [], ch: [], ans: null })

  let blank = false
  let pending: number | null = null
  let current = fresh()

  const flush = () => {
    if (current.q.length || current.ch.length) {
      allQuestions.push(current)
    }
    current = fresh()
    pending = null
  }

  for (const line of lines) {
    if (line === '') {
      blank = true
      continue
    }

    const hadBlank = blank
    blank = false

    const ansMatch = line.match(P_ANS)
    if (ansMatch) {
      current.ans = ansMatch[1].trim()
      flush()
      continue
    }

    const choiceMatch = line.match(/^([*✓✔]*)\s*\(?([A-Fa-fأابجدهو])\s*(?:[.):-]|،)\s*(.*)$/)
    if (choiceMatch && pending === null && current.q.length && mapAnswerLetter(choiceMatch[2]) === ANSWER_LETTERS[current.ch.length]) {
      current.ch.push(choiceMatch[1] ? `*${choiceMatch[3].trim()}` : choiceMatch[3].trim())
      if (!choiceMatch[3].trim()) {
        pending = current.ch.length - 1
      }
      continue
    }

    if (pending !== null) {
      current.ch[pending] = `${current.ch[pending]} ${line}`.trim()
      pending = null
      continue
    }

    if (current.ch.length) {
      if (hadBlank && current.ch.length >= 2) {
        flush()
        current.q.push(line)
      } else {
        current.ch[current.ch.length - 1] = `${current.ch[current.ch.length - 1]} ${line}`.trim()
      }
      continue
    }

    current.q.push(line)
  }

  flush()

  const asPlain = allQuestions
    .map((q) => {
      const payload = [
        ...(keep ? q.q : [q.q.join(' ')]),
        ...q.ch.map((choice, i) => `${ANSWER_LETTERS[i]}) ${choice}`),
        q.ans != null ? `Answer: ${q.ans}` : '',
      ]
      return payload.filter(Boolean).join('\n')
    })
    .join('\n\n')

  return parsePlainTextInput(asPlain, options)
}

export function parseBySource(source: ParseSourceMode, raw: string, options: ParseOptions): ParseResult {
  if (source === 'import') {
    return parseImportInput(raw, { section: options.section, base: options.base })
  }

  if (source === 'text') {
    return parsePlainTextInput(raw, options)
  }

  if (source === 'notebook') {
    return parseNotebookInput(raw, options)
  }

  return parseExcelLikeInput(raw, options)
}
