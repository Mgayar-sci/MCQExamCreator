import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExamDataProvider } from '@/context/ExamDataContext'
import { CURRENT_STORAGE_KEY } from '@/constants/exam'
import { ExamBuilderPage } from '@/routes/exam-builder/ExamBuilderPage'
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

describe('ExamBuilderPage workflow', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(seedRows))
  })

  it('generates exam versions and shows key csv output', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExamBuilderPage />
      </ExamDataProvider>,
    )

    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    expect(await screen.findByText('Exam versions generated.')).toBeInTheDocument()
    expect(screen.getByDisplayValue(/version,number,answer_letter,printIndex,section/)).toBeInTheDocument()
  })
})
