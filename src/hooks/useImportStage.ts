import { useState } from 'react'
import type { ParseResult } from '@/services/parsers'

export function useImportStage() {
  const [staged, setStaged] = useState<ParseResult | null>(null)

  return {
    staged,
    setStaged,
  }
}
