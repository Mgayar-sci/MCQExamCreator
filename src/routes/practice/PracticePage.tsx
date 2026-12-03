import { useExamDataContext } from '@/hooks/useExamDataContext'

export function PracticePage() {
  const { totalRows } = useExamDataContext()

  return (
    <section className="page-card">
      <h2>Practice</h2>
      {totalRows === 0 ? (
        <p className="page-note">No questions loaded yet. Import data first on the Import/Edit page.</p>
      ) : (
        <p>Practice flow will be moved here with preserved answer-check behavior.</p>
      )}
    </section>
  )
}
