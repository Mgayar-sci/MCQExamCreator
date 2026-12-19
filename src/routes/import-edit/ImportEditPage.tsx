import { useMemo, useState, type ChangeEvent } from 'react'
import { ANSWER_LETTERS } from '@/constants/exam'
import { useExamDataContext } from '@/hooks/useExamDataContext'
import { useImportStage } from '@/hooks/useImportStage'
import { columnsFor } from '@/services/export'
import type { ParseSourceMode } from '@/services/parsers'
import {
  applyPrintIndexMode,
  closeChoiceGaps,
  removeDuplicateChoices,
  removeDuplicateQuestions,
  renumberPrintIndices,
  shuffleChoiceRows,
  type PrintIndexMode,
} from '@/services/transform'
import { validateRows } from '@/services/validate'
import type { QuestionRow } from '@/types/exam'

const EXCEL_PLACEHOLDER = [
  '1\t"Which key selects all text in a document?\n"\t\t\t\t\t\t\t\tD',
  '\ta.\tCtrl+M\tb.\tCtrl+F\tc.\tCtrl+B\td.\tCtrl+A\t\t',
  '2\tWhat is the default page orientation?\t\t\t\t\t\t\t\tA',
  '\ta.\tPortrait\tb.\tLandscape\tc.\tLong sides\td.\tNone of these\t\t',
  '3\tWhich tab is used to change font size?\t\t\t\t\t\t\t\tB',
  '\ta.\tInsert\tb.\tHome\tc.\tReview\td.\tNone of these',
].join('\n')

type EditableDatasetCellProps = {
  label: string
  value: string | number
  type?: 'text' | 'number'
  options?: string[]
  onCommit: (value: string) => void
}

function EditableDatasetCell({ label, value, type = 'text', options, onCommit }: EditableDatasetCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(String(value ?? ''))
  const originalValue = String(value ?? '')

  const commit = () => {
    if (draft !== originalValue) {
      onCommit(draft)
    }
    setIsEditing(false)
  }

  if (!isEditing) {
    return (
      <button
        type="button"
        className="dataset-cell-display"
        aria-label={`Edit ${label}`}
        title={`Edit ${label}`}
        onClick={() => setIsEditing(true)}
      >
        {originalValue || '—'}
      </button>
    )
  }

  if (options) {
    return (
      <select
        aria-label={label}
        autoFocus
        value={draft}
        onChange={(event) => {
          const nextValue = event.target.value
          setDraft(nextValue)
          onCommit(nextValue)
          setIsEditing(false)
        }}
      >
        {options.map((option) => (
          <option key={option || '__empty__'} value={option}>
            {option || '—'}
          </option>
        ))}
      </select>
    )
  }

  return (
    <input
      aria-label={label}
      dir="auto"
      type={type}
      autoFocus
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.currentTarget.blur()
        }
      }}
    />
  )
}

export function ImportEditPage() {
  const {
    rows,
    totalRows,
    appendRows,
    replaceRows,
    clearRows,
    updateRow,
    removeRow,
    undo,
    canUndo,
    undoCount,
  } = useExamDataContext()
  const { staged, parse, clear } = useImportStage()

  const [raw, setRaw] = useState('')
  const [section, setSection] = useState('')
  const [source, setSource] = useState<ParseSourceMode>('excel')
  const [keep, setKeep] = useState(false)
  const [base, setBase] = useState(0)
  const [printIndexMode, setPrintIndexMode] = useState<PrintIndexMode>('keep')
  const [startAt, setStartAt] = useState(1)
  const [sectionFilter, setSectionFilter] = useState('__all__')
  const [lastParsedKey, setLastParsedKey] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const parseInputKey = JSON.stringify([raw, section.trim(), source, base, keep, printIndexMode, startAt])
  const inputIsStale = staged !== null && lastParsedKey !== parseInputKey
  const stagedRows = useMemo(
    () => applyPrintIndexMode(staged?.out ?? [], rows, printIndexMode, startAt),
    [staged, rows, printIndexMode, startAt],
  )
  const stagedColumns = useMemo(() => columnsFor(stagedRows), [stagedRows])
  const sectionCounts = useMemo(() => {
    const counts = new Map<string, number>()
    rows.forEach((row) => {
      const name = row.section || ''
      counts.set(name, (counts.get(name) || 0) + 1)
    })
    return [...counts.entries()]
  }, [rows])
  const visibleRows = useMemo(
    () => rows.map((row, index) => ({ row, index })).filter(({ row }) => sectionFilter === '__all__' || (row.section || '') === sectionFilter),
    [rows, sectionFilter],
  )
  const answerDistribution = useMemo(
    () => ANSWER_LETTERS.map((letter) => {
      const count = visibleRows.filter(({ row }) => row.answer_letter === letter).length
      return { letter, count, percentage: visibleRows.length ? Math.round((count / visibleRows.length) * 100) : 0 }
    }).filter(({ count }) => count > 0),
    [visibleRows],
  )
  const validation = useMemo(() => validateRows(rows), [rows])
  const groupedIssues = useMemo(
    () => ({
      err: validation.issues.filter((issue) => issue.kind === 'err'),
      warn: validation.issues.filter((issue) => issue.kind === 'warn'),
      info: validation.issues.filter((issue) => issue.kind === 'info'),
    }),
    [validation],
  )
  const choiceGapCount = validation.issues.filter((issue) => issue.msg === 'blank choice before a filled one').length
  const needsPrintIndexFix = rows.some((row, index) => Number(row.printIndex) !== index + 1)

  const parseInput = () => {
    const result = parse(source, raw, {
      section: section.trim(),
      base,
      keep,
    })
    setLastParsedKey(parseInputKey)

    if (!result.out.length) {
      setNote('No rows were parsed from the current input.')
      return
    }

    setNote(`Parsed ${result.out.length} question rows.`)
  }

  const commitAppend = () => {
    if (!stagedRows.length) {
      return
    }

    appendRows(stagedRows)
    setNote(`Added ${stagedRows.length} rows to dataset.`)
    clear()
  }

  const commitReplace = () => {
    if (!stagedRows.length) {
      return
    }

    replaceRows(stagedRows)
    setNote(`Replaced dataset with ${stagedRows.length} rows.`)
    clear()
  }

  const updateAnswerLetter = (index: number, letter: string) => {
    updateRow(index, { answer_letter: letter }, base)
  }

  const updateDatasetField = (index: number, field: keyof QuestionRow, value: string) => {
    const nextValue = field === 'printIndex' && value.trim() !== '' && !Number.isNaN(Number(value))
      ? Number(value)
      : value
    updateRow(index, { [field]: nextValue } as Partial<QuestionRow>, base)
  }

  const fixDuplicateQuestions = () => {
    const removed = validation.dupQ.size
    replaceRows(removeDuplicateQuestions(rows))
    setNote('Removed ' + removed + ' duplicate question' + (removed === 1 ? '.' : 's.'))
  }

  const fixDuplicateChoices = () => {
    const affectedRows = validation.dupChoices.size
    replaceRows(removeDuplicateChoices(rows, base))
    setNote('Removed duplicate choices from ' + affectedRows + ' row' + (affectedRows === 1 ? '.' : 's.'))
  }

  const fixPrintIndices = () => {
    replaceRows(renumberPrintIndices(rows))
    setNote('Renumbered printIndex for ' + rows.length + ' row' + (rows.length === 1 ? '.' : 's.'))
  }

  const fixChoiceGaps = () => {
    replaceRows(closeChoiceGaps(rows, base))
    setNote('Closed choice gaps in ' + choiceGapCount + ' row' + (choiceGapCount === 1 ? '.' : 's.'))
  }

  const shuffleAllChoices = () => {
    const result = shuffleChoiceRows(rows, base)
    replaceRows(result.rows)
    const skippedMessage = result.skipped
      ? ` (${result.skipped} question${result.skipped === 1 ? '' : 's'} with locked choice order left unchanged)`
      : ''
    setNote(`Choices shuffled${skippedMessage}.`)
  }

  const loadInputFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    if (!file) {
      return
    }

    const extension = file.name.split('.').pop()?.toLowerCase()
    const fileSource: ParseSourceMode =
      extension === 'json' || extension === 'csv' ? 'import' : extension === 'tsv' ? 'excel' : 'text'
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setNote(`Could not read ${file.name}.`)
        return
      }

      setRaw(reader.result)
      setSource(fileSource)
      setNote(`Loaded ${file.name}. Select Parse to stage its contents.`)
    }
    reader.onerror = () => setNote(`Could not read ${file.name}.`)
    reader.readAsText(file)
    event.currentTarget.value = ''
  }

  return (
    <div className="import-edit-page">
      <h2>Import and Edit</h2>
      <p className="page-note">Parse input, review staged rows, then append or replace the dataset.</p>

      <section className="page-card import-panel">
        <h3>Import source</h3>
        <div className="form-grid">
          <label>
            Source mode
            <select value={source} onChange={(event) => setSource(event.target.value as ParseSourceMode)}>
              <option value="excel">Excel exam</option>
              <option value="text">Plain text</option>
              <option value="notebook">NotebookLM</option>
              <option value="import">Import JSON/CSV</option>
            </select>
          </label>
          <label>
            Section
            <input value={section} onChange={(event) => setSection(event.target.value)} placeholder="Optional section" />
          </label>
          <label>
            answer_index base
            <select value={base} onChange={(event) => setBase(Number(event.target.value))}>
              <option value={0}>0-based (A=0)</option>
              <option value={1}>1-based (A=1)</option>
            </select>
          </label>
          <label>
            printIndex mode
            <select
              value={printIndexMode}
              onChange={(event) => setPrintIndexMode(event.target.value as PrintIndexMode)}
            >
              <option value="keep">Keep input numbers</option>
              <option value="start">Start at a number</option>
              <option value="continue">Continue after existing data</option>
            </select>
          </label>
          {printIndexMode === 'start' && (
            <label>
              Start printIndex at
              <input
                type="number"
                value={startAt}
                onChange={(event) => setStartAt(Number(event.target.value))}
              />
            </label>
          )}
          {source !== 'import' && (
            <label className="check-inline">
              <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
              Keep line breaks
            </label>
          )}
        </div>

        <label>
          Raw input
          <textarea
            className="editor-area raw-input"
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            placeholder={
              source === 'import'
                ? 'JSON array or CSV with headers: question, choice_A, choice_B, answer_letter'
                : source === 'notebook'
                  ? 'Question text...\n\nA.\nFirst choice\n\nB.\nSecond choice\nAnswer: B'
                  : source === 'text'
                    ? 'What is ...?\nA) first\nB) second\nC) third\nD) fourth\nAnswer: B'
                      : EXCEL_PLACEHOLDER
            }
            spellCheck={false}
          />
        </label>

        {source === 'import' && (
          <label className="file-input-label">
            Import file (JSON or CSV)
            <input
              type="file"
              accept=".json,.csv,.txt,.tsv,application/json,text/csv,text/plain,text/tab-separated-values"
              onChange={loadInputFile}
            />
          </label>
        )}

        <div className="action-row import-actions">
          <button type="button" className="btn-primary" onClick={parseInput} disabled={!raw.trim()}>
            Parse
          </button>
          {inputIsStale && (
            <p className="parse-stale-message" role="status">
              Input changed since the last parse — press Parse again.
            </p>
          )}
        </div>
      </section>

      {note && <p className="page-note">{note}</p>}

      {staged && (
        <section className="page-card staged-panel">
          <h3>Staged rows ({stagedRows.length})</h3>
          {staged.warns.length > 0 && (
            <div className="issue-panel issue-panel-warning" aria-label="Parse warnings">
              <h4>Warnings</h4>
              <ul className="issue-list">
                {staged.warns.map((warning, index) => <li key={`${warning}-${index}`}>{warning}</li>)}
              </ul>
            </div>
          )}
          {stagedRows.length > 0 && (
            <>
              <div className="table-wrap staged-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      {stagedColumns.map((column) => (
                        <th key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stagedRows.map((row, i) => (
                      <tr key={`${row.printIndex}-${i}`}>
                        <td>{i + 1}</td>
                        {stagedColumns.map((column) => (
                          <td key={column}>{String(row[column as keyof typeof row] ?? '')}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="action-row">
                <button type="button" className="btn-primary" onClick={commitAppend}>
                  Add to existing ({totalRows})
                </button>
                <button type="button" onClick={commitReplace}>
                  Replace dataset
                </button>
                <button type="button" onClick={() => clear()}>
                  Clear staged
                </button>
              </div>
            </>
          )}
          {stagedRows.length === 0 && (
            <div className="action-row">
              <button type="button" onClick={() => clear()}>
                Clear staged
              </button>
            </div>
          )}
        </section>
      )}

      <section className="page-card dataset-panel">
        <div className="dataset-header">
          <h3>Current dataset ({totalRows})</h3>
          <div className="dataset-controls">
            <label className="section-filter-label">
              Section filter
              <select
                aria-label="Filter dataset by section"
                value={sectionFilter}
                onChange={(event) => setSectionFilter(event.target.value)}
              >
                <option value="__all__">All sections</option>
                {sectionCounts.map(([name]) => (
                  <option key={name || '__no_section__'} value={name}>
                    {name || '(no section)'}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={shuffleAllChoices} disabled={!rows.length}>
              Shuffle choices
            </button>
            <button type="button" onClick={() => clearRows()} disabled={!rows.length}>
              Clear dataset
            </button>
            <button type="button" onClick={undo} disabled={!canUndo}>
              Undo ({undoCount})
            </button>
          </div>
        </div>
        <div className="section-chips" aria-label="Section counts">
          {sectionCounts.map(([name, count]) => (
            <span className="section-chip" key={name || '__no_section__'}>
              {name || '(no section)'} : {count}
            </span>
          ))}
        </div>
        <div className="dataset-summary">
          <p className="page-note dataset-count-note">Showing {visibleRows.length} of {totalRows} questions.</p>
          <div className="answer-distribution" aria-label="Answer letter percentages">
            {answerDistribution.map(({ letter, count, percentage }) => (
              <span className="section-chip answer-chip" key={letter}>
                {letter}: {count} ({percentage}%)
              </span>
            ))}
          </div>
        </div>
        {!rows.length ? (
          <p className="page-note">No data loaded yet.</p>
        ) : (
          visibleRows.length === 0 ? (
            <p className="page-note">No questions in this section.</p>
          ) : (
            <div className="table-wrap dataset-table-wrap">
              <table className="dataset-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>printIndex</th>
                  <th>question</th>
                  {ANSWER_LETTERS.map((letter) => (
                    <th key={`choice-${letter}`}>choice_{letter}</th>
                  ))}
                  <th>answer_letter</th>
                  <th>answer_index</th>
                  <th>answer_text</th>
                  <th>section</th>
                  <th>action</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map(({ row, index }) => {
                  const rowIssues = validation.issues.filter((issue) => issue.row === index + 1)
                  const rowClass = rowIssues.some((issue) => issue.kind === 'err')
                    ? 'validation-error'
                    : rowIssues.some((issue) => issue.kind === 'warn')
                      ? 'validation-warning'
                      : undefined
                  const duplicateChoices = validation.dupChoices.get(index)
                  const needsRenumber = Number(row.printIndex) !== index + 1

                  return (
                    <tr className={rowClass} key={`${row.printIndex}-${index}`}>
                      <td>{index + 1}</td>
                      <td className={needsRenumber ? 'print-index-needs-renumber' : undefined}>
                        <EditableDatasetCell
                          key={`print-index-${index}-${row.printIndex}`}
                          label={`Question ${index + 1} printIndex`}
                          value={row.printIndex}
                          type="number"
                          onCommit={(value) => updateDatasetField(index, 'printIndex', value)}
                        />
                      </td>
                      <td>
                        <EditableDatasetCell
                          key={`question-${index}-${row.question}`}
                          label={`Question ${index + 1} question`}
                          value={row.question}
                          onCommit={(value) => updateDatasetField(index, 'question', value)}
                        />
                      </td>
                      {ANSWER_LETTERS.map((letter) => (
                        <td
                          className={duplicateChoices?.has(letter) ? 'duplicate-choice' : undefined}
                          data-choice-letter={letter}
                          key={`choice-${letter}`}
                        >
                          <EditableDatasetCell
                            key={`choice-${letter}-${index}-${row[`choice_${letter}`]}`}
                            label={`Question ${index + 1} choice ${letter}`}
                            value={row[`choice_${letter}`]}
                            onCommit={(value) => updateDatasetField(index, `choice_${letter}`, value)}
                          />
                        </td>
                      ))}
                      <td>
                        <EditableDatasetCell
                          key={`answer-letter-${index}-${row.answer_letter}`}
                          label={`Question ${index + 1} answer letter`}
                          value={row.answer_letter}
                          options={['', ...ANSWER_LETTERS]}
                          onCommit={(value) => updateAnswerLetter(index, value)}
                        />
                      </td>
                      <td>{row.answer_index}</td>
                      <td>{row.answer_text}</td>
                      <td>
                        <EditableDatasetCell
                          key={`section-${index}-${row.section}`}
                          label={`Question ${index + 1} section`}
                          value={row.section}
                          onCommit={(value) => updateDatasetField(index, 'section', value)}
                        />
                      </td>
                      <td>
                        <button type="button" onClick={() => removeRow(index)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              </table>
            </div>
          )
        )}
      </section>

      <section className="page-card validation-panel">
        <h3>Validation summary</h3>
        <p className="page-note">
          Errors: {groupedIssues.err.length} | Warnings: {groupedIssues.warn.length} | Notes: {groupedIssues.info.length}
        </p>
        {(validation.dupQ.size > 0 || validation.dupChoices.size > 0 || needsPrintIndexFix || validation.gap) && (
          <div className="action-row">
            {validation.dupQ.size > 0 && (
              <button type="button" onClick={fixDuplicateQuestions}>
                Remove duplicate questions ({validation.dupQ.size})
              </button>
            )}
            {validation.dupChoices.size > 0 && (
              <button type="button" onClick={fixDuplicateChoices}>
                Remove duplicate choices ({validation.dupChoices.size})
              </button>
            )}
            {needsPrintIndexFix && (
              <button type="button" onClick={fixPrintIndices}>
                Renumber printIndex ({rows.length})
              </button>
            )}
            {validation.gap && (
              <button type="button" onClick={fixChoiceGaps}>
                Close choice gaps ({choiceGapCount})
              </button>
            )}
          </div>
        )}
        {validation.issues.length === 0 ? (
          <p className="page-note">No validation issues.</p>
        ) : (
          <div className="validation-grid">
            <section>
              <h4>Errors ({groupedIssues.err.length})</h4>
              {groupedIssues.err.length === 0 ? (
                <p className="page-note">No errors.</p>
              ) : (
                <ul className="issue-list">
                  {groupedIssues.err.map((issue, index) => (
                    <li key={`err-${issue.row}-${issue.msg}-${index}`}>Row {issue.row}: {issue.msg}</li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <h4>Warnings ({groupedIssues.warn.length})</h4>
              {groupedIssues.warn.length === 0 ? (
                <p className="page-note">No warnings.</p>
              ) : (
                <ul className="issue-list">
                  {groupedIssues.warn.map((issue, index) => (
                    <li key={`warn-${issue.row}-${issue.msg}-${index}`}>Row {issue.row}: {issue.msg}</li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <h4>Notes ({groupedIssues.info.length})</h4>
              {groupedIssues.info.length === 0 ? (
                <p className="page-note">No notes.</p>
              ) : (
                <ul className="issue-list">
                  {groupedIssues.info.map((issue, index) => (
                    <li key={`info-${issue.row}-${issue.msg}-${index}`}>Row {issue.row}: {issue.msg}</li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </section>
    </div>
  )
}
