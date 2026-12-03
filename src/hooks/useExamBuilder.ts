import { useState } from 'react'
import { EXAM_BUILDER_STORAGE_KEY } from '@/constants/exam'

export function useExamBuilder() {
  const [title, setTitle] = useState(() => {
    const raw = localStorage.getItem(EXAM_BUILDER_STORAGE_KEY)
    if (!raw) {
      return 'Exam'
    }

    try {
      const parsed = JSON.parse(raw) as { m?: { title?: string } }
      return parsed.m?.title || 'Exam'
    } catch {
      return 'Exam'
    }
  })

  return {
    title,
    setTitle,
  }
}
