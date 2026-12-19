import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, vi } from 'vitest'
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

  afterEach(() => {
    vi.restoreAllMocks()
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
    expect(screen.getByRole('button', { name: 'Edit Question 1 question' })).toHaveTextContent('Capital of France?')
    expect(screen.getByRole('button', { name: 'Edit Question 2 question' })).toHaveTextContent('2 + 2 = ?')
  })

  it('loads TXT, JSON, and CSV files and parses them through the selected source mode', async () => {
    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const fileCases = [
      {
        name: 'questions.txt',
        contents: plainSample,
        source: 'text',
        rowCount: 2,
      },
      {
        name: 'questions.json',
        contents: JSON.stringify([
          {
            question: 'JSON uploaded question?',
            choice_A: 'First',
            choice_B: 'Second',
            choice_C: 'Third',
            choice_D: 'Fourth',
            answer_letter: 'B',
          },
        ]),
        source: 'import',
        rowCount: 1,
      },
      {
        name: 'questions.csv',
        contents:
          'question,choice_A,choice_B,choice_C,choice_D,answer_letter\nCSV uploaded question?,First,Second,Third,Fourth,C',
        source: 'import',
        rowCount: 1,
      },
    ] as const

    for (const fileCase of fileCases) {
      await user.selectOptions(screen.getByLabelText('Source mode'), 'import')
      const uploadInput = screen.getByLabelText('Import file (JSON or CSV)')
      await user.upload(uploadInput, new File([fileCase.contents], fileCase.name, { type: 'text/plain' }))

      expect(await screen.findByText(`Loaded ${fileCase.name}. Select Parse to stage its contents.`)).toBeInTheDocument()
      const loadedText = (screen.getByLabelText('Raw input') as HTMLTextAreaElement).value.replace(/\r\n?/g, '\n')
      expect(loadedText).toBe(fileCase.contents.replace(/\r\n?/g, '\n'))
      expect(screen.getByLabelText('Source mode')).toHaveValue(fileCase.source)

      await user.click(screen.getByRole('button', { name: 'Parse' }))
      expect(await screen.findByText(`Parsed ${fileCase.rowCount} question rows.`)).toBeInTheDocument()
      expect(screen.getByText(`Staged rows (${fileCase.rowCount})`)).toBeInTheDocument()
    }
  })

  it('shows source-specific placeholders and controls a stale-parse notice', async () => {
    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const sourceMode = screen.getByLabelText('Source mode')
    const rawInput = screen.getByLabelText('Raw input')
    expect(rawInput).toHaveAttribute('placeholder', expect.stringContaining('Which key selects all text in a document?'))
    expect(rawInput).toHaveAttribute('placeholder', expect.stringContaining('Which tab is used to change font size?'))
    expect(screen.queryByLabelText('Import file (JSON or CSV)')).not.toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Keep line breaks' })).toBeInTheDocument()

    await user.selectOptions(sourceMode, 'text')
    expect(rawInput).toHaveAttribute('placeholder', expect.stringContaining('What is'))
    await user.selectOptions(sourceMode, 'notebook')
    expect(rawInput).toHaveAttribute('placeholder', expect.stringContaining('Question text'))
    await user.selectOptions(sourceMode, 'import')
    expect(rawInput).toHaveAttribute('placeholder', expect.stringContaining('JSON array or CSV'))
    expect(screen.getByLabelText('Import file (JSON or CSV)')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Keep line breaks' })).not.toBeInTheDocument()

    await user.selectOptions(sourceMode, 'text')
    await user.clear(rawInput)
    await user.type(rawInput, plainSample)
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    expect(await screen.findByText('Parsed 2 question rows.')).toBeInTheDocument()

    await user.clear(rawInput)
    await user.type(rawInput, `${plainSample}\n`)
    expect(screen.getByRole('status')).toHaveTextContent('Input changed since the last parse — press Parse again.')
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Section'), 'Geography')
    expect(screen.getByRole('status')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('printIndex mode'), 'start')
    expect(screen.getByRole('status')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Start printIndex at'))
    await user.type(screen.getByLabelText('Start printIndex at'), '30')
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    const stagedPanel = screen.getByText('Staged rows (2)').closest('section') as HTMLElement
    expect(within(stagedPanel).getAllByRole('row')[1].children[1]).toHaveTextContent('30')
    expect(within(stagedPanel).getAllByRole('row')[1]).toHaveTextContent('Geography')
  })

  it('keeps every staged row available inside a bounded scroll panel', async () => {
    const user = userEvent.setup()
    const manyRows = Array.from({ length: 12 }, (_, index) => ({
      ...seedRows[0],
      printIndex: index + 1,
      question: `Staged question ${index + 1}`,
    }))
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    await user.selectOptions(screen.getByLabelText('Source mode'), 'import')
    await user.click(screen.getByLabelText('Raw input'))
    await user.paste(JSON.stringify(manyRows))
    await user.click(screen.getByRole('button', { name: 'Parse' }))

    const stagedPanel = screen.getByText('Staged rows (12)').closest('section') as HTMLElement
    expect(stagedPanel).toHaveClass('page-card')
    expect(within(stagedPanel).getAllByRole('row')).toHaveLength(13)
    expect(within(stagedPanel).getByText('Staged question 12')).toBeInTheDocument()
    expect(stagedPanel.querySelector('.staged-table-wrap')).toBeInTheDocument()
  })

  it('filters dataset rows by section and shows section count chips', async () => {
    const sectionRows: QuestionRow[] = [
      { ...seedRows[0], question: 'Geo one', section: 'Geo' },
      { ...seedRows[0], printIndex: 2, question: 'Geo two', section: 'Geo', answer_letter: 'B', answer_index: 1, answer_text: 'B' },
      { ...seedRows[0], printIndex: 3, question: 'Science one', section: 'Science', answer_letter: 'C', answer_index: 2, answer_text: 'C' },
    ]
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(sectionRows))
    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    expect(screen.getByText('Geo : 2')).toBeInTheDocument()
    expect(screen.getByText('Science : 1')).toBeInTheDocument()
    expect(screen.getByText('A: 1 (33%)')).toBeInTheDocument()
    expect(screen.getByText('B: 1 (33%)')).toBeInTheDocument()
    expect(screen.getByText('C: 1 (33%)')).toBeInTheDocument()
    const datasetPanel = screen.getByText('Current dataset (3)').closest('section') as HTMLElement
    expect(datasetPanel).toHaveClass('page-card')

    await user.selectOptions(screen.getByLabelText('Filter dataset by section'), 'Geo')

    expect(screen.getByText('Showing 2 of 3 questions.')).toBeInTheDocument()
    expect(screen.getByText('A: 1 (50%)')).toBeInTheDocument()
    expect(screen.getByText('B: 1 (50%)')).toBeInTheDocument()
    expect(screen.queryByText('C: 1 (0%)')).not.toBeInTheDocument()
    const datasetTable = within(datasetPanel).getByRole('table')
    expect(within(datasetTable).getAllByRole('row')).toHaveLength(3)
    expect(within(datasetTable).getByRole('button', { name: 'Edit Question 1 question' })).toHaveTextContent('Geo one')
    expect(within(datasetTable).getByRole('button', { name: 'Edit Question 2 question' })).toHaveTextContent('Geo two')
    expect(within(datasetTable).queryByText('Science one')).not.toBeInTheDocument()
  })

  it('edits every dataset field except the derived answer index and text', async () => {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))
    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const editableFields = [
      ['Question 1 printIndex', '11'],
      ['Question 1 question', 'Edited question'],
      ['Question 1 choice A', 'Alpha'],
      ['Question 1 choice B', 'Bravo'],
      ['Question 1 choice C', 'Charlie'],
      ['Question 1 choice D', 'Delta'],
      ['Question 1 choice E', 'Echo'],
      ['Question 1 choice F', 'Foxtrot'],
      ['Question 1 section', 'History'],
    ] as const

    for (const [label, value] of editableFields) {
      await user.click(screen.getByRole('button', { name: `Edit ${label}` }))
      const field = screen.getByLabelText(label)
      await user.clear(field)
      await user.type(field, value)
      await user.keyboard('{Enter}')
    }
    await user.click(screen.getByRole('button', { name: 'Edit Question 1 answer letter' }))
    await user.selectOptions(screen.getByLabelText('Question 1 answer letter'), 'B')

    expect(screen.getByRole('button', { name: 'Edit Question 1 printIndex' })).toHaveTextContent('11')
    expect(screen.getByRole('button', { name: 'Edit Question 1 question' })).toHaveTextContent('Edited question')
    expect(screen.getByRole('button', { name: 'Edit Question 1 choice A' })).toHaveTextContent('Alpha')
    expect(screen.getByRole('button', { name: 'Edit Question 1 choice F' })).toHaveTextContent('Foxtrot')
    expect(screen.getByRole('button', { name: 'Edit Question 1 section' })).toHaveTextContent('History')
    expect(screen.queryByLabelText('Question 1 answer index')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Question 1 answer text')).not.toBeInTheDocument()

    const persistedRow = JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]')[0] as QuestionRow
    expect(persistedRow).toMatchObject({
      printIndex: 11,
      question: 'Edited question',
      choice_A: 'Alpha',
      choice_B: 'Bravo',
      choice_C: 'Charlie',
      choice_D: 'Delta',
      choice_E: 'Echo',
      choice_F: 'Foxtrot',
      answer_letter: 'B',
      answer_index: 1,
      answer_text: 'Bravo',
      section: 'History',
    })
  })

  it('replaces dataset and supports deleting a row', async () => {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    expect(screen.getByText('Seed row should disappear')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Remove duplicate questions/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Remove duplicate choices/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Renumber printIndex/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Close choice gaps/ })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Source mode'), 'text')
    await user.type(screen.getByLabelText('Raw input'), plainSample)
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    await user.click(screen.getByRole('button', { name: 'Replace dataset' }))

    expect(await screen.findByText('Replaced dataset with 2 rows.')).toBeInTheDocument()
    expect(screen.queryByText('Seed row should disappear')).not.toBeInTheDocument()

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' })
    await user.click(deleteButtons[0])

    expect(screen.getByText('Current dataset (1)')).toBeInTheDocument()
  })

  it('undoes edits, deletions, appends, and replacements in reverse order', async () => {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const undoButton = screen.getByRole('button', { name: 'Undo (0)' })
    expect(undoButton).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Edit Question 1 answer letter' }))
    const answerSelect = screen.getByLabelText('Question 1 answer letter')
    await user.selectOptions(answerSelect, 'B')
    expect(screen.getByRole('button', { name: 'Undo (1)' })).toBeEnabled()
    expect(JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]')[0].answer_letter).toBe('B')

    await user.click(screen.getByRole('button', { name: 'Undo (1)' }))
    expect(screen.getByRole('button', { name: 'Undo (0)' })).toBeDisabled()
    expect(JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]')[0].answer_letter).toBe('A')

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByText('Current dataset (0)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo (1)' }))
    expect(screen.getByText('Seed row should disappear')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Source mode'), 'text')
    await user.type(screen.getByLabelText('Raw input'), plainSample)
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    await user.click(screen.getByRole('button', { name: /Add to existing/ }))
    expect(screen.getByText('Current dataset (3)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo (1)' }))
    expect(screen.getByText('Current dataset (1)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Parse' }))
    await user.click(screen.getByRole('button', { name: 'Replace dataset' }))
    expect(screen.getByText('Current dataset (2)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo (1)' }))
    expect(screen.getByText('Seed row should disappear')).toBeInTheDocument()
    expect(screen.getByText('Current dataset (1)')).toBeInTheDocument()
  })

  it('keeps, starts, and continues printIndex numbering on staged commits', async () => {
    const existingRows = [
      { ...seedRows[0], printIndex: 4, question: 'Existing question four' },
      { ...seedRows[0], printIndex: 8, question: 'Existing question eight' },
    ]
    const importedRows = [
      { ...seedRows[0], printIndex: 7, question: 'Imported question seven' },
      { ...seedRows[0], printIndex: 12, question: 'Imported question twelve' },
    ]
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(existingRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const getStagedPrintIndices = () => {
      const stagedBlock = screen.getByText('Staged rows (2)').parentElement as HTMLElement
      return within(stagedBlock)
        .getAllByRole('row')
        .slice(1)
        .map((row) => row.children[1].textContent)
    }

    await user.selectOptions(screen.getByLabelText('Source mode'), 'import')
    await user.click(screen.getByLabelText('Raw input'))
    await user.paste(JSON.stringify(importedRows))
    await user.click(screen.getByRole('button', { name: 'Parse' }))

    expect(getStagedPrintIndices()).toEqual(['7', '12'])
    await user.click(screen.getByRole('button', { name: /Add to existing/ }))
    expect(JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]').map((row: QuestionRow) => row.printIndex)).toEqual([
      4, 8, 7, 12,
    ])

    await user.selectOptions(screen.getByLabelText('printIndex mode'), 'start')
    await user.clear(screen.getByLabelText('Start printIndex at'))
    await user.type(screen.getByLabelText('Start printIndex at'), '20')
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    expect(getStagedPrintIndices()).toEqual(['20', '21'])
    await user.click(screen.getByRole('button', { name: /Add to existing/ }))

    await user.selectOptions(screen.getByLabelText('printIndex mode'), 'continue')
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    expect(getStagedPrintIndices()).toEqual(['22', '23'])
    await user.click(screen.getByRole('button', { name: /Add to existing/ }))

    expect(JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]').map((row: QuestionRow) => row.printIndex)).toEqual([
      4, 8, 7, 12, 20, 21, 22, 23,
    ])
  })

  it('shuffles unlocked choices while preserving locked choice order and answer fields', async () => {
    const shuffleRows: QuestionRow[] = [
      {
        ...seedRows[0],
        question: 'Unlocked question',
        answer_letter: 'B',
        answer_index: 1,
        answer_text: 'B',
      },
      {
        ...seedRows[0],
        question: 'Locked question',
        choice_D: 'All of the above',
        answer_letter: 'D',
        answer_index: 3,
        answer_text: 'All of the above',
      },
    ]
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(shuffleRows))
    vi.spyOn(Math, 'random').mockReturnValue(0)

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const table = screen.getByRole('table')
    const getChoices = (row: HTMLElement) =>
      [...row.querySelectorAll('td[data-choice-letter]')].map(
        (cell) => cell.querySelector('input')?.getAttribute('value') || cell.textContent?.trim() || '',
      )
    const dataRows = within(table).getAllByRole('row')
    const lockedChoicesBefore = getChoices(dataRows[2])

    await user.click(screen.getByRole('button', { name: 'Shuffle choices' }))

    expect(getChoices(within(table).getAllByRole('row')[1])).toEqual(['B', 'C', 'D', 'A', '—', '—'])
    expect(within(within(table).getAllByRole('row')[1]).getByRole('button', { name: 'Edit Question 1 answer letter' })).toHaveTextContent('A')
    expect(getChoices(within(table).getAllByRole('row')[2])).toEqual(lockedChoicesBefore)
    expect(within(within(table).getAllByRole('row')[2]).getByRole('button', { name: 'Edit Question 2 answer letter' })).toHaveTextContent('D')
    expect(screen.getByText('Choices shuffled (1 question with locked choice order left unchanged).')).toBeInTheDocument()

    const persistedRows = JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]') as QuestionRow[]
    expect(persistedRows[0]).toMatchObject({ answer_letter: 'A', answer_index: 0, answer_text: 'B' })
    expect(persistedRows[1]).toEqual(shuffleRows[1])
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

    await user.click(screen.getByRole('button', { name: 'Edit Question 2 question' }))
    const duplicatedQuestionInput = screen.getByLabelText('Question 2 question')
    await user.clear(duplicatedQuestionInput)
    await user.type(duplicatedQuestionInput, 'Unique question')
    await user.keyboard('{Enter}')

    await user.click(screen.getByRole('button', { name: 'Edit Question 2 answer letter' }))
    await user.selectOptions(screen.getByLabelText('Question 2 answer letter'), 'A')

    expect(screen.getByText('Errors: 0 | Warnings: 0 | Notes: 2')).toBeInTheDocument()
    expect(screen.queryByText('Row 2: no valid answer letter')).not.toBeInTheDocument()
    expect(screen.queryByText('Row 2: same question as row 1')).not.toBeInTheDocument()
  })

  it('applies duplicate removal, printIndex renumbering, and choice-gap fixes', async () => {
    const fixRows: QuestionRow[] = [
      {
        printIndex: 8,
        question: 'Keep this question',
        choice_A: 'First choice',
        choice_B: '',
        choice_C: 'Correct choice',
        choice_D: 'Last choice',
        choice_E: '',
        choice_F: '',
        answer_letter: 'C',
        answer_index: 2,
        answer_text: 'Correct choice',
        section: 'S1',
      },
      {
        printIndex: 8,
        question: 'Keep this question',
        choice_A: 'Other A',
        choice_B: 'Other B',
        choice_C: 'Other C',
        choice_D: 'Other D',
        choice_E: '',
        choice_F: '',
        answer_letter: 'A',
        answer_index: 0,
        answer_text: 'Other A',
        section: 'S1',
      },
      {
        printIndex: 20,
        question: 'Another question',
        choice_A: 'A choice',
        choice_B: 'B choice',
        choice_C: 'C choice',
        choice_D: 'D choice',
        choice_E: '',
        choice_F: '',
        answer_letter: 'B',
        answer_index: 1,
        answer_text: 'B choice',
        section: 'S2',
      },
    ]
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(fixRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Edit Question 1 printIndex' }))
    expect(screen.getByLabelText('Question 1 printIndex')).toHaveValue(8)
    expect(screen.getByLabelText('Question 1 printIndex').closest('td')).toHaveClass('print-index-needs-renumber')
    await user.click(screen.getByRole('button', { name: 'Renumber printIndex (3)' }))
    expect(screen.getByText('Renumbered printIndex for 3 rows.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Renumber printIndex/ })).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]').map((row: QuestionRow) => row.printIndex)).toEqual([
      1, 2, 3,
    ])

    await user.click(screen.getByRole('button', { name: 'Remove duplicate questions (1)' }))
    expect(screen.getByText('Removed 1 duplicate question.')).toBeInTheDocument()
    expect(screen.getByText('Current dataset (2)')).toBeInTheDocument()
    expect(screen.getByText('Keep this question')).toBeInTheDocument()
    expect(screen.queryByText('Another question')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Renumber printIndex (2)' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Renumber printIndex (2)' }))
    expect(screen.getByText('Renumbered printIndex for 2 rows.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Renumber printIndex/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close choice gaps (1)' }))
    expect(screen.getByText('Closed choice gaps in 1 row.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Close choice gaps/ })).not.toBeInTheDocument()
    const savedRows = JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]') as QuestionRow[]
    expect(savedRows[0]).toMatchObject({
      choice_A: 'First choice',
      choice_B: 'Correct choice',
      choice_C: 'Last choice',
      choice_D: '',
      answer_letter: 'B',
      answer_index: 1,
      answer_text: 'Correct choice',
    })
  })

  it('highlights validation rows and removes duplicate choices while preserving the answer', async () => {
    const duplicateChoiceRows: QuestionRow[] = [
      {
        printIndex: 1,
        question: 'Missing answer question',
        choice_A: 'Choice A',
        choice_B: 'Choice B',
        choice_C: 'Choice C',
        choice_D: 'Choice D',
        choice_E: '',
        choice_F: '',
        answer_letter: '',
        answer_index: '',
        answer_text: '',
        section: 'S1',
      },
      {
        printIndex: 2,
        question: 'Duplicate choice question',
        choice_A: 'Repeated choice',
        choice_B: ' repeated   choice ',
        choice_C: 'Other choice',
        choice_D: 'Last choice',
        choice_E: '',
        choice_F: '',
        answer_letter: 'B',
        answer_index: 1,
        answer_text: ' repeated   choice ',
        section: 'S1',
      },
    ]
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(duplicateChoiceRows))

    const user = userEvent.setup()
    render(
      <ExamDataProvider>
        <ImportEditPage />
      </ExamDataProvider>,
    )

    const datasetTable = screen.getByRole('table')
    expect(within(datasetTable).getByRole('columnheader', { name: 'printIndex' })).toBeInTheDocument()
    for (const letter of ['A', 'B', 'C', 'D', 'E', 'F']) {
      expect(within(datasetTable).getByRole('columnheader', { name: `choice_${letter}` })).toBeInTheDocument()
    }

    const tableRows = within(datasetTable).getAllByRole('row')
    expect(tableRows[1]).toHaveClass('validation-error')
    expect(tableRows[2]).toHaveClass('validation-warning')
    const highlightedChoices = tableRows[2].querySelectorAll('td.duplicate-choice')
    expect(highlightedChoices).toHaveLength(2)
    expect(highlightedChoices[0]).toHaveAttribute('data-choice-letter', 'A')
    expect(highlightedChoices[1]).toHaveAttribute('data-choice-letter', 'B')
    expect(screen.getByRole('button', { name: 'Remove duplicate choices (1)' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove duplicate choices (1)' }))

    expect(screen.getByText('Removed duplicate choices from 1 row.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Remove duplicate choices/ })).not.toBeInTheDocument()
    const savedRows = JSON.parse(localStorage.getItem(CURRENT_STORAGE_KEY) || '[]') as QuestionRow[]
    expect(savedRows[1]).toMatchObject({
      choice_A: 'Repeated choice',
      choice_B: 'Other choice',
      choice_C: 'Last choice',
      choice_D: '',
      answer_letter: 'A',
      answer_index: 0,
      answer_text: 'Repeated choice',
    })
    expect(screen.queryByText('Row 2: duplicate choices')).not.toBeInTheDocument()
  })
})
