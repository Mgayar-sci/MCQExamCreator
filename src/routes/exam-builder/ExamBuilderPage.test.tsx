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
  {
    printIndex: 2,
    question: '2 + 2 = ?',
    choice_A: '3',
    choice_B: '4',
    choice_C: '5',
    choice_D: '6',
    choice_E: '',
    choice_F: '',
    answer_letter: 'B',
    answer_index: 1,
    answer_text: '4',
    section: 'Math',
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

  it('updates preview html when section headings and mark toggles change', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExamBuilderPage />
      </ExamDataProvider>,
    )

    const totalMark = screen.getByLabelText('Total mark')
    await user.clear(totalMark)
    await user.type(totalMark, '20')

    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    const preview = await screen.findByTitle('Exam preview') as HTMLIFrameElement
    expect(preview.srcdoc).toContain('<h2 dir="auto">Geo</h2>')
    expect(preview.srcdoc).toContain('class="qm"')

    await user.click(screen.getByLabelText('Section headings'))
    await user.click(screen.getByLabelText('Show mark per question'))
    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    const updatedPreview = await screen.findByTitle('Exam preview') as HTMLIFrameElement
    expect(updatedPreview.srcdoc).not.toContain('<h2 dir="auto">Geo</h2>')
    expect(updatedPreview.srcdoc).not.toContain('class="qm"')
  })

  it('removes key page from preview when answer key mode is none', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExamBuilderPage />
      </ExamDataProvider>,
    )

    await user.selectOptions(screen.getByLabelText('Answer key mode'), 'none')
    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    const preview = await screen.findByTitle('Exam preview') as HTMLIFrameElement
    expect(preview.srcdoc).not.toContain('Correct answers')
  })

  it('shows separate version and answer-key preview tabs', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExamBuilderPage />
      </ExamDataProvider>,
    )

    fireEvent.change(screen.getByLabelText('Versions'), { target: { value: '2' } })
    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    expect(screen.getByRole('tab', { name: 'Version 1' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Version 2' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Version 1 — Answer Key' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Version 2 — Answer Key' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Version 2 — Answer Key' }))
    const preview = await screen.findByTitle('Exam preview') as HTMLIFrameElement
    expect(preview.srcdoc).toContain('Answer key')
    expect(preview.srcdoc).toContain('Correct answers')
  })

  it('shows printable download, key download, and print actions after generation', async () => {
    const user = userEvent.setup()

    render(
      <ExamDataProvider>
        <ExamBuilderPage />
      </ExamDataProvider>,
    )

    await user.click(screen.getByRole('button', { name: /Generate exams/ }))

    expect(screen.getByRole('button', { name: 'Download printable HTML' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Download key CSV' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Download key JSON' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Download full exam CSV' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Download full exam JSON' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Print' })).toBeEnabled()

    expect(screen.getByLabelText('Answer key CSV')).toBeInTheDocument()
    expect(screen.getByLabelText('Answer key JSON')).toBeInTheDocument()
    expect(screen.getByLabelText('Full exam CSV')).toBeInTheDocument()
    expect(screen.getByLabelText('Full exam JSON')).toBeInTheDocument()
  })
})
