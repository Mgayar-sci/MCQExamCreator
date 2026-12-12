import type { QuestionRow } from '@/types/exam'

const HEAD = ['printIndex', 'question', 'choice_A', 'choice_B', 'choice_C', 'choice_D'] as const
const TAIL = ['answer_letter', 'answer_index', 'answer_text', 'section'] as const

export function columnsFor(rows: QuestionRow[]): string[] {
  return [
    ...HEAD,
    ...(rows.some((row) => String(row.choice_E || '').trim() || String(row.choice_F || '').trim())
      ? ['choice_E']
      : []),
    ...(rows.some((row) => String(row.choice_F || '').trim()) ? ['choice_F'] : []),
    ...TAIL,
  ]
}

function escapeCsvValue(value: unknown, delimiter: string): string {
  const asString = String(value ?? '')
  return asString.includes(delimiter) || /["\n\r]/.test(asString)
    ? `"${asString.replace(/"/g, '""')}"`
    : asString
}

export function toJson(rows: QuestionRow[]): string {
  const cols = columnsFor(rows)
  return JSON.stringify(
    rows.map((row) => {
      const next: Record<string, string | number | null> = {}
      cols.forEach((col) => {
        const value = row[col as keyof QuestionRow]
        next[col] = col === 'answer_index' && value === '' ? null : (value as string | number)
      })
      return next
    }),
    null,
    2,
  )
}

export function toCsv(rows: QuestionRow[], delimiter = ','): string {
  const cols = columnsFor(rows)
  return [
    cols.join(delimiter),
    ...rows.map((row) =>
      cols
        .map((col) => escapeCsvValue(row[col as keyof QuestionRow], delimiter))
        .join(delimiter),
    ),
  ].join('\n')
}

export function withUtf8Bom(content: string, enabled: boolean): string {
  return enabled ? `\uFEFF${content}` : content
}
