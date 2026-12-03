import { useMemo } from 'react'
import { useExamDataContext } from '@/hooks/useExamDataContext'

export function ExportPage() {
  const { rows } = useExamDataContext()

  const preview = useMemo(() => JSON.stringify(rows.slice(0, 3), null, 2), [rows])

  return (
    <section className="page-card">
      <h2>Export</h2>
      <p>Export options will be wired to migration-safe CSV and JSON services.</p>
      <h3>Data preview</h3>
      <pre className="preview-box">{preview || '[]'}</pre>
    </section>
  )
}
