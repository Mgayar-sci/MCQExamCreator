import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CURRENT_STORAGE_KEY } from '@/constants/exam'
import plainSample from '@/tests/fixtures/plain-sample.txt?raw'
import { ExamDataProvider } from '@/context/ExamDataContext'
import { ImportEditPage } from '@/routes/import-edit/ImportEditPage'
import type { QuestionRow } from '@/types/exam'

const seedRows: QuestionRow[] = [
  {
    printIndex: 1,
    question: 'Seed row should disappear',
    choice_A: 'A',
    choice_B: 'B',
    choice_C: 'C',
    choice_D: 'D',
    choice_E: '',
    choice_F: '',
    answer_letter: 'A',
    answer_index: 0,
    answer_text: 'A',
    section: 'Seed',
  },
]

describe('ImportEditPage workflow', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('parses plain text and appends staged rows into dataset', async () => {
    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    await user.selectOptions(screen.getByLabelText('Source mode'), 'text')
    await user.type(screen.getByLabelText('Raw input'), plainSample)
    await user.click(screen.getByRole('button', { name: 'Parse' }))

    expect(await screen.findByText('Parsed 2 question rows.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Add to existing/ }))

    expect(await screen.findByText('Added 2 rows to dataset.')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Capital of France?')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2 + 2 = ?')).toBeInTheDocument()
  })

  it('replaces dataset and supports deleting a row', async () => {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    expect(screen.getByDisplayValue('Seed row should disappear')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Source mode'), 'text')
    await user.type(screen.getByLabelText('Raw input'), plainSample)
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    await user.click(screen.getByRole('button', { name: 'Replace dataset' }))

    expect(await screen.findByText('Replaced dataset with 2 rows.')).toBeInTheDocument()
    expect(screen.queryByDisplayValue('Seed row should disappear')).not.toBeInTheDocument()

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' })
    await user.click(deleteButtons[0])

    expect(screen.getByText('Current dataset (1)')).toBeInTheDocument()
  })

  it('shows grouped validation issues and updates after edits', async () => {
    const invalidRows: QuestionRow[] = [
      {
        printIndex: 1,
        question: 'Duplicated question',
        choice_A: 'Choice A',
        choice_B: 'Choice B',
        choice_C: 'Choice C',
        choice_D: '',
        choice_E: '',
        choice_F: '',
        answer_letter: 'A',
        answer_index: 0,
        answer_text: 'Choice A',
        section: 'S1',
      },
      {
        printIndex: 2,
        question: 'Duplicated question',
        choice_A: 'Choice A',
        choice_B: 'Choice B',
        choice_C: 'Choice C',
        choice_D: '',
        choice_E: '',
        choice_F: '',
        answer_letter: '',
        answer_index: '',
        answer_text: '',
        section: 'S1',
      },
    ]

    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(invalidRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    expect(screen.getByText('Errors: 1 | Warnings: 1 | Notes: 2')).toBeInTheDocument()
    expect(screen.getByText('Errors (1)')).toBeInTheDocument()
    expect(screen.getByText('Warnings (1)')).toBeInTheDocument()
    expect(screen.getByText('Notes (2)')).toBeInTheDocument()
    expect(screen.getByText('Row 2: no valid answer letter')).toBeInTheDocument()
    expect(screen.getByText('Row 2: same question as row 1')).toBeInTheDocument()

    const duplicatedQuestionInputs = screen.getAllByDisplayValue('Duplicated question')
    await user.clear(duplicatedQuestionInputs[1])
    await user.type(duplicatedQuestionInputs[1], 'Unique question')

    const datasetTable = screen.getByText('Current dataset (2)').closest('div')
    const tableRows = within(datasetTable as HTMLElement).getAllByRole('row')
    const secondDataRow = tableRows[2]
    const answerLetterSelect = within(secondDataRow).getByRole('combobox')
    await user.selectOptions(answerLetterSelect, 'A')

    expect(screen.getByText('Errors: 0 | Warnings: 0 | Notes: 2')).toBeInTheDocument()
    expect(screen.queryByText('Row 2: no valid answer letter')).not.toBeInTheDocument()
    expect(screen.queryByText('Row 2: same question as row 1')).not.toBeInTheDocument()
  })
})
