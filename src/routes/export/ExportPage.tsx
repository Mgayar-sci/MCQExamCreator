import { useMemo } from 'react'
import { EmptyState } from '@/components/common/EmptyState'
import { useExamDataContext } from '@/hooks/useExamDataContext'
import { toCsv, toJson } from '@/services/export'

export function ExportPage() {
  const { rows } = useExamDataContext()

  const csv = useMemo(() => (rows.length ? toCsv(rows, ',') : ''), [rows])
  const json = useMemo(() => (rows.length ? toJson(rows) : '[]'), [rows])

  const copy = async (value: string) => {
    if (!value) {
      return
    }

    await navigator.clipboard.writeText(value)
  }

  return (
    <section className="page-card">
      <h2>Export</h2>
      {rows.length === 0 && (
        <EmptyState
          title="Nothing to export"
          message="Import or create question data before exporting CSV or JSON."
          actionLabel="Go to Import/Edit"
        />
      )}
      {rows.length > 0 && (
        <>
      <p className="page-note">Export uses extracted CSV/JSON services with legacy-compatible column logic.</p>

      <h3>CSV</h3>
      <textarea className="editor-area" value={csv} readOnly />
      <div className="action-row">
        <button type="button" className="btn-primary" onClick={() => copy(csv)} disabled={!csv}>
          Copy CSV
        </button>
      </div>

      <h3>JSON</h3>
      <textarea className="editor-area" value={json} readOnly />
      <div className="action-row">
        <button type="button" className="btn-primary" onClick={() => copy(json)} disabled={!rows.length}>
          Copy JSON
        </button>
      </div>
        </>
      )}
    </section>
  )
}
