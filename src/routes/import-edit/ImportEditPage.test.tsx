import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import plainSample from '@/tests/fixtures/plain-sample.txt?raw'
import { ExamDataProvider } from '@/context/ExamDataContext'
import { ImportEditPage } from '@/routes/import-edit/ImportEditPage'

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
})
