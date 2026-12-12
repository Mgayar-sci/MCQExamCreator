import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/common/EmptyState'
import { useExamDataContext } from '@/hooks/useExamDataContext'
import { downloadTextFile } from '@/services/export/download'
import { toCsv, toJson, withUtf8Bom } from '@/services/export'

export function ExportPage() {
  const { rows } = useExamDataContext()
  const [note, setNote] = useState('')
  const [delimiter, setDelimiter] = useState(',')
  const [includeBom, setIncludeBom] = useState(true)
  const [sectionFilter, setSectionFilter] = useState<string | null>(null)

  const sections = useMemo(() => [...new Set(rows.map((row) => row.section || ''))], [rows])
  const exportRows = useMemo(
    () => (sectionFilter === null ? rows : rows.filter((row) => row.section === sectionFilter)),
    [rows, sectionFilter],
  )
  const csv = useMemo(() => (exportRows.length ? toCsv(exportRows, delimiter) : ''), [exportRows, delimiter])
  const json = useMemo(() => (exportRows.length ? toJson(exportRows) : '[]'), [exportRows])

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
      const content = ext === 'csv' ? withUtf8Bom(value, includeBom) : value
      const result = await downloadTextFile(`exam.${ext}`, content, mimeType)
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

      <div className="form-grid">
        <label>
          Section
          <select
            value={sectionFilter === null ? '__all__' : sectionFilter}
            onChange={(event) => setSectionFilter(event.target.value === '__all__' ? null : event.target.value)}
          >
            <option value="__all__">All sections</option>
            {sections.map((section) => (
              <option key={section || '__no_section__'} value={section}>
                {section || '(no section)'}
              </option>
            ))}
          </select>
        </label>
        <label>
          CSV delimiter
          <select value={delimiter} onChange={(event) => setDelimiter(event.target.value)}>
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value="\t">Tab</option>
          </select>
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={includeBom} onChange={(event) => setIncludeBom(event.target.checked)} />
          Add UTF-8 BOM to downloaded CSV
        </label>
      </div>
      <p className="page-note">
        Exporting {sectionFilter === null ? 'all sections' : sectionFilter || '(no section)'} ({exportRows.length} rows).
      </p>

      <h3>CSV</h3>
      <textarea aria-label="CSV output" className="editor-area" value={csv} readOnly />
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
      <textarea aria-label="JSON output" className="editor-area" value={json} readOnly />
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
