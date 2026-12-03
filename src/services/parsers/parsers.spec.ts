import { describe, expect, it } from 'vitest'
import { parseExcelLikeInput } from '@/services/parsers'

describe('parseExcelLikeInput', () => {
  it('returns a migration placeholder warning until legacy extraction is complete', () => {
    const result = parseExcelLikeInput('1\tQuestion\tA\tB\tC\tD')

    expect(result.out).toEqual([])
    expect(result.warns.length).toBeGreaterThan(0)
  })
})
