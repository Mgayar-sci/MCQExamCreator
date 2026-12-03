import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ExamBuilderPage } from '@/routes/exam-builder/ExamBuilderPage'
import { ExportPage } from '@/routes/export/ExportPage'
import { ImportEditPage } from '@/routes/import-edit/ImportEditPage'
import { PracticePage } from '@/routes/practice/PracticePage'

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/import-edit" replace />} />
        <Route path="/import-edit" element={<ImportEditPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/exam-builder" element={<ExamBuilderPage />} />
        <Route path="/export" element={<ExportPage />} />
      </Routes>
    </AppLayout>
  )
}

export default App
