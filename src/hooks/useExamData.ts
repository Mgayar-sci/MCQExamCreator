import { useMemo, useState } from 'react'
import { loadRowsWithLegacyFallback, persistRows } from '@/persistence/storage'
import { deriveAnswerFields } from '@/services/transform'
import type { QuestionRow } from '@/types/exam'

const MAX_HISTORY = 20

type ExamDataState = {
  rows: QuestionRow[]
  history: QuestionRow[][]
}

export function useExamData() {
  const [state, setState] = useState<ExamDataState>(() => ({ rows: loadRowsWithLegacyFallback(), history: [] }))
  const { rows, history } = state

  const totalRows = rows.length
  const sections = useMemo(() => {
    return [...new Set(rows.map((row) => row.section || '(no section)'))]
  }, [rows])

  const updateRows = (getNextRows: (current: QuestionRow[]) => QuestionRow[]) => {
    setState((current) => {
      const nextRows = getNextRows(current.rows)
      if (nextRows === current.rows) {
        return current
      }

      persistRows(nextRows)
      return {
        rows: nextRows,
        history: [...current.history, current.rows].slice(-MAX_HISTORY),
      }
    })
  }

  const replaceRows = (nextRows: QuestionRow[]) => {
    updateRows(() => nextRows)
  }

  const appendRows = (nextRows: QuestionRow[]) => {
    updateRows((current) => [...current, ...nextRows])
  }

  const clearRows = () => {
    updateRows(() => [])
  }

  const updateRow = (index: number, patch: Partial<QuestionRow>, base = 0) => {
    updateRows((current) => {
      if (index < 0 || index >= current.length) {
        return current
      }

      return current.map((row, i) => {
        if (i !== index) {
          return row
        }

        return deriveAnswerFields({ ...row, ...patch }, base)
      })
    })
  }

  const removeRow = (index: number) => {
    updateRows((current) => (index < 0 || index >= current.length ? current : current.filter((_, i) => i !== index)))
  }

  const undo = () => {
    setState((current) => {
      if (!current.history.length) {
        return current
      }

      const rowsToRestore = current.history[current.history.length - 1]
      persistRows(rowsToRestore)
      return {
        rows: rowsToRestore,
        history: current.history.slice(0, -1),
      }
    })
  }

  return {
    rows,
    totalRows,
    sections,
    canUndo: history.length > 0,
    undoCount: history.length,
    undo,
    replaceRows,
    appendRows,
    clearRows,
    updateRow,
    removeRow,
  }
}
