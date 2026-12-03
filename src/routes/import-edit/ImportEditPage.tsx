import { useExamDataContext } from '@/hooks/useExamDataContext'

export function ImportEditPage() {
  const { totalRows, sections } = useExamDataContext()

  return (
    <section className="page-card">
      <h2>Import and Edit</h2>
      <p>
        This page is the migration target for source-mode parsing, staged previews, and editable
        tables.
      </p>
      <p>
        Current stored questions: <strong>{totalRows}</strong>
      </p>
      <p>
        Current sections: <strong>{sections.join(', ') || '(none)'}</strong>
      </p>
      <p className="page-note">
        Next implementation step: extract parser logic from legacy HTML into
        src/services/parsers and wire parse-stage hooks.
      </p>
    </section>
  )
}
