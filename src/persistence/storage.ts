import { CURRENT_STORAGE_KEY, LEGACY_STORAGE_KEY } from '@/constants/exam'
import type { LegacyStorageShape, QuestionRow } from '@/types/exam'

function parseStoredData(raw: string | null): QuestionRow[] {
  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw) as LegacyStorageShape | QuestionRow[]
    if (Array.isArray(parsed)) {
      return parsed
    }

    if (Array.isArray(parsed.data)) {
      return parsed.data
    }
  } catch {
    return []
  }

  return []
}

export function loadRowsWithLegacyFallback(): QuestionRow[] {
  const current = parseStoredData(localStorage.getItem(CURRENT_STORAGE_KEY))
  if (current.length > 0) {
    return current
  }

  const legacy = parseStoredData(localStorage.getItem(LEGACY_STORAGE_KEY))
  if (legacy.length > 0) {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(legacy))
  }

  return legacy
}

export function persistRows(rows: QuestionRow[]): void {
  localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(rows))
}
