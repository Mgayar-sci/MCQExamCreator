import { describe, expect, it } from 'vitest'
import excelMissingAnswer from '@/tests/fixtures/excel-missing-answer.tsv?raw'
import excelSample from '@/tests/fixtures/excel-sample.tsv?raw'
import importMissingQuestionCsv from '@/tests/fixtures/import-missing-question.csv?raw'
import importSemicolonAnswerTextCsv from '@/tests/fixtures/import-semicolon-answer-text.csv?raw'
import importSample from '@/tests/fixtures/import-sample.json?raw'
import notebookMissingAnswer from '@/tests/fixtures/notebook-missing-answer.txt?raw'
import notebookSample from '@/tests/fixtures/notebook-sample.txt?raw'
import plainAnswerKey from '@/tests/fixtures/plain-answer-key.txt?raw'
import plainAnswerKeyMissingChoice from '@/tests/fixtures/plain-answer-key-missing-choice.txt?raw'
import plainAnswerKeyNoisy from '@/tests/fixtures/plain-answer-key-noisy.txt?raw'
import plainAnswerKeyQuestionNumber from '@/tests/fixtures/plain-answer-key-question-number.txt?raw'
import plainArabicAnswer from '@/tests/fixtures/plain-arabic-answer.txt?raw'
import plainMissingAnswer from '@/tests/fixtures/plain-missing-answer.txt?raw'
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

  it('parses semicolon-delimited import and derives answer from answer_text', () => {
    const result = parseImportInput(importSemicolonAnswerTextCsv, { section: 'Fallback', base: 0 })

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(1)
    expect(result.out[0].printIndex).toBe(10)
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].answer_text).toBe('Jupiter')
    expect(result.out[0].section).toBe('Space')
  })

  it('routes source mode through parseBySource', () => {
    const result = parseBySource('text', plainSample, options)

    expect(result.out).toHaveLength(2)
    expect(result.warns).toEqual([])
  })

  it('reports warnings for excel rows with missing answer and too few choices', () => {
    const result = parseExcelLikeInput(excelMissingAnswer, options)

    expect(result.out).toHaveLength(1)
    expect(result.warns.some((warn) => warn.includes('fewer than 2 choices found'))).toBe(true)
    expect(result.warns.some((warn) => warn.includes('no answer found'))).toBe(true)
  })

  it('reports warnings for plain text rows with no answer detection', () => {
    const result = parsePlainTextInput(plainMissingAnswer, options)

    expect(result.out).toHaveLength(1)
    expect(result.warns.some((warn) => warn.includes('no answer found'))).toBe(true)
  })

  it('uses answer key mapping when inline answer lines are absent', () => {
    const result = parsePlainTextInput(plainAnswerKey, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(2)
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].answer_text).toBe('Paris')
    expect(result.out[1].answer_letter).toBe('C')
    expect(result.out[1].answer_text).toBe('4')
  })

  it('extracts answer key mappings even when key section contains noisy lines', () => {
    const result = parsePlainTextInput(plainAnswerKeyNoisy, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(2)
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[1].answer_letter).toBe('C')
  })

  it('uses question numbers from answer key mapping when print indices are non-sequential', () => {
    const result = parsePlainTextInput(plainAnswerKeyQuestionNumber, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(1)
    expect(result.out[0].printIndex).toBe(5)
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].answer_text).toBe('Jupiter')
  })

  it('reports warning when answer key points to a missing choice', () => {
    const result = parsePlainTextInput(plainAnswerKeyMissingChoice, options)

    expect(result.out).toHaveLength(1)
    expect(result.out[0].answer_letter).toBe('D')
    expect(result.warns.some((warn) => warn.includes('answer D has no choice'))).toBe(true)
  })

  it('reports import warnings when CSV header lacks question', () => {
    const result = parseImportInput(importMissingQuestionCsv, { section: 'Fallback', base: 0 })

    expect(result.out).toHaveLength(1)
    expect(result.warns.some((warn) => warn.includes('No “question” header found'))).toBe(true)
    expect(result.warns.some((warn) => warn.includes('empty question'))).toBe(true)
  })

  it('reports notebook warning when no answer can be inferred', () => {
    const result = parseNotebookInput(notebookMissingAnswer, options)

    expect(result.out).toHaveLength(1)
    expect(result.out[0].answer_letter).toBe('')
    expect(result.warns.some((warn) => warn.includes('no answer found'))).toBe(true)
  })

  it('parses arabic answer markers and arabic letter mapping', () => {
    const result = parsePlainTextInput(plainArabicAnswer, options)

    expect(result.warns).toEqual([])
    expect(result.out).toHaveLength(1)
    expect(result.out[0].answer_letter).toBe('B')
    expect(result.out[0].answer_text).toBe('باريس')
  })
})
