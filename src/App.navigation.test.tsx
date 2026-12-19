import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'
import { CURRENT_STORAGE_KEY } from '@/constants/exam'
import { ExamDataProvider } from '@/context/ExamDataContext'
import type { QuestionRow } from '@/types/exam'

const seedRows: QuestionRow[] = [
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

describe('App route continuity', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))
  })

  it('keeps shared dataset state when navigating between routes', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <MemoryRouter initialEntries={['/practice']}>
          <App />
        </MemoryRouter>
      </ExamDataProvider>,
    )

    expect(screen.getByText(/Dataset:/)).toBeInTheDocument()
    expect(screen.queryByText('Migration shell: Vite + React + TypeScript with route boundaries.')).not.toBeInTheDocument()
    expect(screen.getByText(/questions \| Sections:/)).toBeInTheDocument()
    expect(screen.getByText(/1 valid questions are available for practice/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Export' }))

    expect(screen.getByRole('heading', { level: 2, name: 'Export' })).toBeInTheDocument()
    expect(screen.getAllByDisplayValue(/Capital of France\?/)).toHaveLength(2)
  })

  it('routes empty-state guard actions back to Import and Edit', async () => {
    const user = userEvent.setup()
    localStorage.removeItem(CURRENT_STORAGE_KEY)

    render(
      <ExamDataProvider>
        <MemoryRouter initialEntries={['/practice']}>
          <App />
        </MemoryRouter>
      </ExamDataProvider>,
    )

    expect(screen.getByRole('heading', { level: 3, name: 'No questions loaded' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Go to Import/Edit' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Exam Builder' }))
    expect(screen.getByRole('heading', { level: 3, name: 'No eligible questions' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Go to Import/Edit' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Export' }))
    expect(screen.getByRole('heading', { level: 3, name: 'Nothing to export' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Go to Import/Edit' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeInTheDocument()
  })

  it('keeps committed dataset after navigating away from Import and Edit and returning', async () => {
    const user = userEvent.setup()
    localStorage.removeItem(CURRENT_STORAGE_KEY)

    render(
      <ExamDataProvider>
        <MemoryRouter initialEntries={['/import-edit']}>
          <App />
        </MemoryRouter>
      </ExamDataProvider>,
    )

    await user.selectOptions(screen.getByLabelText('Source mode'), 'text')
    await user.type(
      screen.getByLabelText('Raw input'),
      'Largest planet?\nA) Earth\nB) Jupiter\nC) Mars\nD) Venus\nAnswer: B',
    )
    await user.click(screen.getByRole('button', { name: 'Parse' }))
    await user.click(screen.getByRole('button', { name: 'Replace dataset' }))

    expect(await screen.findByText('Replaced dataset with 1 rows.')).toBeInTheDocument()
    expect(screen.getByText(/Current dataset \(1\)/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Practice' }))
    expect(screen.getByText(/1 valid questions are available for practice/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Export' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Export' })).toBeInTheDocument()
    expect(screen.getAllByDisplayValue(/Largest planet\?/)).toHaveLength(2)

    await user.click(screen.getByRole('link', { name: 'Import/Edit' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeInTheDocument()
    expect(screen.getByText('Largest planet?')).toBeInTheDocument()
  })

  it('keeps edited question text after navigating away and back', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <MemoryRouter initialEntries={['/import-edit']}>
          <App />
        </MemoryRouter>
      </ExamDataProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Edit Question 1 question' }))
    const questionInput = screen.getByLabelText('Question 1 question')
    await user.clear(questionInput)
    await user.type(questionInput, 'Capital city of France?')
    await user.keyboard('{Enter}')

    expect(screen.getByRole('button', { name: 'Edit Question 1 question' })).toHaveTextContent('Capital city of France?')

    await user.click(screen.getByRole('link', { name: 'Export' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Export' })).toBeInTheDocument()
    expect(screen.getAllByDisplayValue(/Capital city of France\?/)).toHaveLength(2)

    await user.click(screen.getByRole('link', { name: 'Import/Edit' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit Question 1 question' })).toHaveTextContent('Capital city of France?')
  })
})
