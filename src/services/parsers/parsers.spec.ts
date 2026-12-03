import { describe, expect, it } from 'vitest'
import excelSample from '@/tests/fixtures/excel-sample.tsv?raw'
import importSample from '@/tests/fixtures/import-sample.json?raw'
import notebookSample from '@/tests/fixtures/notebook-sample.txt?raw'
import plainSample from '@/tests/fixtures/plain-sample.txt?raw'
import {
  parseBySource,
  parseExcelLikeInput,
  parseImportInput,
  parseNotebookInput,
  parsePlainTextInput,
} from '@/services/parsers'

const options = {
  section: 'General',
  base: 0,
  keep: false,
}

describe('parsers parity baseline', () => {
  it('parses excel-like input with answer derivation', () => {
    const result = parseExcelLikeInput(excelSample, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(1)
    expect(result.out[0].question).toBe('What is 2 + 2?')
    expect(result.out[0].choice_B).toBe('4')
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].answer_index).toBe(1)
    expect(result.out[0].answer_text).toBe('4')
  })

  it('parses plain text blocks with answer lines', () => {
    const result = parsePlainTextInput(plainSample, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(2)
    expect(result.out[0].question).toBe('Capital of France?')
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[1].question).toBe('2 + 2 = ?')
    expect(result.out[1].answer_text).toBe('4')
  })

  it('parses notebook format through notebook parser path', () => {
    const result = parseNotebookInput(notebookSample, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(1)
    expect(result.out[0].question).toBe('Capital of France?')
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].answer_text).toBe('Paris')
  })

  it('parses import JSON and preserves provided section', () => {
    const result = parseImportInput(importSample, { section: 'Fallback', base: 0 })

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(1)
    expect(result.out[0].printIndex).toBe(7)
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].section).toBe('Imported')
  })

  it('routes source mode through parseBySource', () => {
    const result = parseBySource('text', plainSample, options)

    expect(result.out).toHaveLength(2)
    expect(result.warns).toEqual([])
  })
})
