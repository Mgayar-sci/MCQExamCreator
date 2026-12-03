import { createContext } from 'react'
import type { useExamData } from '@/hooks/useExamData'

type ExamDataContextValue = ReturnType<typeof useExamData>

export const examDataContext = createContext<ExamDataContextValue | null>(null)
