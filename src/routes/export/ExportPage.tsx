import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/common/EmptyState'
import { useExamDataContext } from '@/hooks/useExamDataContext'
import { downloadTextFile } from '@/services/export/download'
import { toCsv, toJson } from '@/services/export'

export function ExportPage() {
  const { rows } = useExamDataContext()
  const [note, setNote] = useState('')

  const csv = useMemo(() => (rows.length ? toCsv(rows, ',') : ''), [rows])
  const json = useMemo(() => (rows.length ? toJson(rows) : '[]'), [rows])

  const copy = async (value: string) => {
    if (!value) {
      return
    }

    await navigator.clipboard.writeText(value)
  }

  const download = async (value: string, ext: 'csv' | 'json') => {
    if (!value) {
      return
    }

    const mimeType = ext === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8'
    try {
      const result = await downloadTextFile(`exam.${ext}`, value, mimeType)
      setNote(`${result.message} ${ext.toUpperCase()} ready.`)
    } catch {
      setNote('Download unavailable. Use Copy instead.')
    }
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
        <button
          type="button"
          className="btn-secondary"
          onClick={() => download(csv, 'csv')}
          disabled={!csv}
        >
          Download CSV
        </button>
      </div>

      <h3>JSON</h3>
      <textarea className="editor-area" value={json} readOnly />
      <div className="action-row">
        <button type="button" className="btn-primary" onClick={() => copy(json)} disabled={!rows.length}>
          Copy JSON
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => download(json, 'json')}
          disabled={!rows.length}
        >
          Download JSON
        </button>
      </div>

      {note && <p className="note">{note}</p>}
        </>
      )}
    </section>
  )
}
