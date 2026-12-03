import type { ReactNode } from 'react'
import { examDataContext } from '@/context/exam-data-context'
import { useExamData } from '@/hooks/useExamData'

export function ExamDataProvider({ children }: { children: ReactNode }) {
  const value = useExamData()
  return <examDataContext.Provider value={value}>{children}</examDataContext.Provider>
}
