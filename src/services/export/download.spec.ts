import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadTextFile, safeDownloadFilename } from '@/services/export/download'

describe('downloadTextFile', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('starts a browser Blob download', async () => {
    const createObjectURL = vi.fn(() => 'blob:test')
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL })

    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

    const result = await downloadTextFile('exam.json', '[]', 'application/json')

    expect(createObjectURL).toHaveBeenCalled()
    expect(click).toHaveBeenCalled()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test')
    expect(result.method).toBe('browser')
  })

  it('sanitizes generated filenames', () => {
    expect(safeDownloadFilename('CG 101 / Midterm')).toBe('CG_101_Midterm')
  })
})
