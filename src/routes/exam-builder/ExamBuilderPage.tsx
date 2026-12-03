import { useExamDataContext } from '@/hooks/useExamDataContext'

export function ExamBuilderPage() {
  const { totalRows } = useExamDataContext()

  return (
    <section className="page-card">
      <h2>Exam Builder</h2>
      {totalRows === 0 ? (
        <p className="page-note">No eligible questions yet. Import and validate data before building exams.</p>
      ) : (
        <p>
          Exam generation controls and printable preview will be implemented here using extracted
          services.
        </p>
      )}
    </section>
  )
}
