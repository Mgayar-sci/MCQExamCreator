import { useMemo, useState } from 'react'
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

function loadInitialRows(): QuestionRow[] {
  const current = parseStoredData(localStorage.getItem(CURRENT_STORAGE_KEY))
  if (current.length > 0) {
    return current
  }

  return parseStoredData(localStorage.getItem(LEGACY_STORAGE_KEY))
}

export function useExamData() {
  const [rows, setRows] = useState<QuestionRow[]>(() => loadInitialRows())

  const totalRows = rows.length
  const sections = useMemo(() => {
    return [...new Set(rows.map((row) => row.section || '(no section)'))]
  }, [rows])

  const replaceRows = (nextRows: QuestionRow[]) => {
    setRows(nextRows)
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(nextRows))
  }

  return {
    rows,
    totalRows,
    sections,
    replaceRows,
  }
}
