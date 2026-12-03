import { useMemo, useState } from 'react'
import { CURRENT_STORAGE_KEY, LEGACY_STORAGE_KEY } from '@/constants/exam'
import { deriveAnswerFields } from '@/services/transform'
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

  const persist = (nextRows: QuestionRow[]) => {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(nextRows))
  }

  const replaceRows = (nextRows: QuestionRow[]) => {
    setRows(nextRows)
    persist(nextRows)
  }

  const appendRows = (nextRows: QuestionRow[]) => {
    setRows((current) => {
      const merged = [...current, ...nextRows]
      persist(merged)
      return merged
    })
  }

  const clearRows = () => {
    setRows([])
    persist([])
  }

  const updateRow = (index: number, patch: Partial<QuestionRow>, base = 0) => {
    setRows((current) => {
      const next = current.map((row, i) => {
        if (i !== index) {
          return row
        }

        const merged = {
          ...row,
          ...patch,
        }

        return deriveAnswerFields(merged, base)
      })
      persist(next)
      return next
    })
  }

  const removeRow = (index: number) => {
    setRows((current) => {
      const next = current.filter((_, i) => i !== index)
      persist(next)
      return next
    })
  }

  return {
    rows,
    totalRows,
    sections,
    replaceRows,
    appendRows,
    clearRows,
    updateRow,
    removeRow,
  }
}
