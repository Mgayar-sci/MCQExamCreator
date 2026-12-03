import type { QuestionRow } from '@/types/exam'

export type ParseResult = {
  out: QuestionRow[]
  warns: string[]
}

export function parseExcelLikeInput(_raw: string): ParseResult {
  void _raw
  return {
    out: [],
    warns: ['Parser migration pending: extract from legacy HTML implementation.'],
  }
}

export function parsePlainTextInput(_raw: string): ParseResult {
  void _raw
  return {
    out: [],
    warns: ['Parser migration pending: extract from legacy HTML implementation.'],
  }
}

export function parseNotebookInput(_raw: string): ParseResult {
  void _raw
  return {
    out: [],
    warns: ['Parser migration pending: extract from legacy HTML implementation.'],
  }
}

export function parseImportInput(_raw: string): ParseResult {
  void _raw
  return {
    out: [],
    warns: ['Parser migration pending: extract from legacy HTML implementation.'],
  }
}
