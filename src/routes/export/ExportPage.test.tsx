import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CURRENT_STORAGE_KEY } from '@/constants/exam'
import { ExamDataProvider } from '@/context/ExamDataContext'
import { ExportPage } from '@/routes/export/ExportPage'
import * as downloadService from '@/services/export/download'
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
  {
    printIndex: 2,
    question: 'Which planet do we live on?',
    choice_A: 'Mars',
    choice_B: 'Earth',
    choice_C: 'Venus',
    choice_D: 'Jupiter',
    choice_E: '',
    choice_F: '',
    answer_letter: 'B',
    answer_index: 1,
    answer_text: 'Earth',
    section: 'Science',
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

  it('filters both outputs by section, changes CSV delimiter, and toggles download BOM', async () => {
    const user = userEvent.setup()
    const downloadSpy = vi.spyOn(downloadService, 'downloadTextFile')

    render(
      <ExamDataProvider>
        <ExportPage />
      </ExamDataProvider>,
    )

    const csvOutput = screen.getByLabelText('CSV output')
    const jsonOutput = screen.getByLabelText('JSON output')
    expect((csvOutput as HTMLTextAreaElement).value).toContain('Capital of France?')
    expect((csvOutput as HTMLTextAreaElement).value).toContain('Which planet do we live on?')
    expect(JSON.parse((jsonOutput as HTMLTextAreaElement).value)).toHaveLength(2)

    await user.selectOptions(screen.getByLabelText('CSV delimiter'), ';')
    expect((csvOutput as HTMLTextAreaElement).value).toContain('printIndex;question;choice_A')

    await user.selectOptions(screen.getByLabelText('Section'), 'Geo')
    expect((csvOutput as HTMLTextAreaElement).value).toContain('Capital of France?')
    expect((csvOutput as HTMLTextAreaElement).value).not.toContain('Which planet do we live on?')
    expect(JSON.parse((jsonOutput as HTMLTextAreaElement).value)).toHaveLength(1)
    expect(JSON.parse((jsonOutput as HTMLTextAreaElement).value)[0].section).toBe('Geo')

    await user.click(screen.getByRole('button', { name: 'Download CSV' }))
    expect(await screen.findByText(/Browser download started/)).toBeInTheDocument()
    expect(downloadSpy).toHaveBeenLastCalledWith(
      'exam.csv',
      `\uFEFF${(csvOutput as HTMLTextAreaElement).value}`,
      'text/csv;charset=utf-8',
    )

    await user.click(screen.getByRole('checkbox', { name: 'Add UTF-8 BOM to downloaded CSV' }))
    await user.click(screen.getByRole('button', { name: 'Download CSV' }))
    expect(downloadSpy).toHaveBeenLastCalledWith(
      'exam.csv',
      (csvOutput as HTMLTextAreaElement).value,
      'text/csv;charset=utf-8',
    )
  })
})
