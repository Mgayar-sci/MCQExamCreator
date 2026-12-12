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

export function ImportEditPage() {
  const {
    rows,
    totalRows,
    sections,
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
  const [note, setNote] = useState('')

  const stagedRows = useMemo(
    () => applyPrintIndexMode(staged?.out ?? [], rows, printIndexMode, startAt),
    [staged, rows, printIndexMode, startAt],
  )
  const stagedColumns = useMemo(() => columnsFor(stagedRows), [stagedRows])
  const dataColumns = useMemo(() => columnsFor(rows), [rows])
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

  const updateQuestion = (index: number, question: string) => {
    updateRow(index, { question }, base)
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
    <section className="page-card">
      <h2>Import and Edit</h2>
      <p className="page-note">Parse input, review staged rows, then append or replace the dataset.</p>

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
        <label className="check-inline">
          <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
          Keep line breaks
        </label>
      </div>

      <label>
        Raw input
        <textarea
          className="editor-area"
          value={raw}
          onChange={(event) => setRaw(event.target.value)}
          placeholder="Paste exam content here..."
          spellCheck={false}
        />
      </label>

      <label>
        Import file (JSON, CSV, TXT, or TSV)
        <input
          type="file"
          accept=".json,.csv,.txt,.tsv,application/json,text/csv,text/plain,text/tab-separated-values"
          onChange={loadInputFile}
        />
      </label>

      <div className="action-row">
        <button type="button" className="btn-primary" onClick={parseInput} disabled={!raw.trim()}>
          Parse
        </button>
        <button type="button" onClick={() => clear()} disabled={!staged}>
          Clear staged
        </button>
        <button type="button" onClick={() => clearRows()} disabled={!rows.length}>
          Clear dataset
        </button>
        <button type="button" onClick={undo} disabled={!canUndo}>
          Undo ({undoCount})
        </button>
      </div>

      {note && <p className="page-note">{note}</p>}

      {staged && (
        <div className="block-stack">
          <h3>Staged rows ({stagedRows.length})</h3>
          {staged.warns.length > 0 && <p className="warn-text">Warnings: {staged.warns.join(' | ')}</p>}
          {stagedRows.length > 0 && (
            <>
              <div className="table-wrap">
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
                    {stagedRows.slice(0, 10).map((row, i) => (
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
              </div>
            </>
          )}
        </div>
      )}

      <div className="block-stack">
        <h3>Current dataset ({totalRows})</h3>
        <p className="page-note">Sections: {sections.join(', ') || '(none)'}</p>
        {!rows.length ? (
          <p className="page-note">No data loaded yet.</p>
        ) : (
          <>
            <div className="action-row">
              <button type="button" onClick={shuffleAllChoices}>
                Shuffle choices
              </button>
            </div>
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
                  <th>answer_text</th>
                  <th>section</th>
                  <th>action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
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
                      <td className={needsRenumber ? 'print-index-needs-renumber' : undefined}>{row.printIndex}</td>
                      <td>
                        <input
                          value={row.question}
                          onChange={(event) => updateQuestion(index, event.target.value)}
                        />
                      </td>
                      {ANSWER_LETTERS.map((letter) => (
                        <td
                          className={duplicateChoices?.has(letter) ? 'duplicate-choice' : undefined}
                          data-choice-letter={letter}
                          key={`choice-${letter}`}
                        >
                          {row[`choice_${letter}`]}
                        </td>
                      ))}
                      <td>
                        <select
                          value={row.answer_letter}
                          onChange={(event) => updateAnswerLetter(index, event.target.value)}
                        >
                          <option value="">-</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                          <option value="E">E</option>
                          <option value="F">F</option>
                        </select>
                      </td>
                      <td>{row.answer_text}</td>
                      <td>{row.section}</td>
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
          </>
        )}
        <p className="page-note">Detected export columns: {dataColumns.join(', ') || '(none)'}</p>
      </div>

      <div className="block-stack">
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
      </div>
    </section>
  )
}
