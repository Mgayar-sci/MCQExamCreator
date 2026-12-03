import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CURRENT_STORAGE_KEY } from '@/constants/exam'
import { ExamDataProvider } from '@/context/ExamDataContext'
import { PracticePage } from '@/routes/practice/PracticePage'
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

describe('PracticePage workflow', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))
  })

  it('runs practice flow and enables retry missed after a wrong answer', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <PracticePage />
      </ExamDataProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Start practice' }))

    expect(await screen.findByText('Capital of France?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'A. Berlin' }))
    await user.click(screen.getByRole('button', { name: 'Finish' }))

    expect(await screen.findByText('Missed questions (1):')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry missed' })).toBeEnabled()
  })
})
