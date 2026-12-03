import type { QuestionRow } from '@/types/exam'

export type ValidationIssue = {
  kind: 'err' | 'warn' | 'info'
  msg: string
  row: number
}

export function validateRows(_rows: QuestionRow[]): ValidationIssue[] {
  void _rows
  return []
}
