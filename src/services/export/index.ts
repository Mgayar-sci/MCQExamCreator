import type { QuestionRow } from '@/types/exam'

export function toJson(rows: QuestionRow[]): string {
  return JSON.stringify(rows, null, 2)
}

export function toCsv(_rows: QuestionRow[]): string {
  void _rows
  return ''
}
