import { useContext } from 'react'
import { examDataContext } from '@/context/exam-data-context'

export function useExamDataContext() {
  const context = useContext(examDataContext)
  if (!context) {
    throw new Error('useExamDataContext must be used within ExamDataProvider')
  }

  return context
}
