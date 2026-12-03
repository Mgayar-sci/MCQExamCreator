import { useState } from 'react'
import { parseBySource, type ParseOptions, type ParseResult, type ParseSourceMode } from '@/services/parsers'

export function useImportStage() {
  const [staged, setStaged] = useState<ParseResult | null>(null)

  const parse = (source: ParseSourceMode, raw: string, options: ParseOptions) => {
    const result = parseBySource(source, raw, options)
    setStaged(result)
    return result
  }

  const clear = () => setStaged(null)

  return {
    staged,
    parse,
    clear,
  }
}
