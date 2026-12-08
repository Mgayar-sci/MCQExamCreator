import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CURRENT_STORAGE_KEY } from '@/constants/exam'
import { ExamDataProvider } from '@/context/ExamDataContext'
import { ExportPage } from '@/routes/export/ExportPage'
import type { QuestionRow } from '@/types/exam'

const sampleRows: QuestionRow[] = [
  {
    printIndex: 1,
    question: 'Capital of France?',
    choice_A: 'Berlin',
    choice_B: 'Paris',
    choice_C: 'Rome',
    choice_D: 'Madrid',
    choice_E: '',
    choice_F: '',
    answer_letter: 'B',
    answer_index: 1,
    answer_text: 'Paris',
    section: 'Geo',
  },
]

describe('ExportPage download workflow', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(sampleRows))
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:test') })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('offers CSV and JSON browser download actions', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExportPage />
      </ExamDataProvider>,
    )

    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Download JSON' })).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Download CSV' }))

    expect(await screen.findByText(/Browser download started/)).toBeInTheDocument()
  })
})
