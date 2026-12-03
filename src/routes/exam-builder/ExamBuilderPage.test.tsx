import { fireEvent, render, screen } from '@testing-library/react'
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

  it('supports multi-version generation and writes version 2 rows to key csv', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExamBuilderPage />
      </ExamDataProvider>,
    )

    fireEvent.change(screen.getByLabelText('Versions'), { target: { value: '2' } })
    await user.click(screen.getByLabelText('Shuffle questions'))
    await user.click(screen.getByLabelText('Shuffle choices'))
    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    const keyCsv = screen.getByDisplayValue(/version,number,answer_letter,printIndex,section/) as HTMLTextAreaElement
    expect(keyCsv.value).toContain('2,1,')
  })
})
