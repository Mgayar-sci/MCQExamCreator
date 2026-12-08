import { useMemo, useRef, useState } from 'react'
import { ANSWER_LETTERS } from '@/constants/exam'
import { EmptyState } from '@/components/common/EmptyState'
import { useExamDataContext } from '@/hooks/useExamDataContext'
import { downloadTextFile, safeDownloadFilename } from '@/services/export/download'
import { buildExamKeyCsv, buildExamKeyJson, buildFullExamCsv, buildFullExamJson, buildStandaloneAnswerKeyHtml, buildStandaloneExamHtml } from '@/services/export/printable'
import { balanceAnswerLetters, isLockedChoiceOrder, remapChoices, shuffleArray } from '@/services/transform'
import type { QuestionRow } from '@/types/exam'

function choiceCount(row: QuestionRow): number {
  return ANSWER_LETTERS.filter((letter) => String(row[`choice_${letter}`]).trim()).length
}

function isValidQuestion(row: QuestionRow): boolean {
  const letter = row.answer_letter as (typeof ANSWER_LETTERS)[number]
  return ANSWER_LETTERS.includes(letter) && String(row[`choice_${letter}`]).trim() !== '' && choiceCount(row) >= 2
}

function distribution(rows: QuestionRow[]): Record<string, number> {
  const out: Record<string, number> = {}
  ANSWER_LETTERS.forEach((letter) => {
    out[letter] = 0
  })

  rows.forEach((row) => {
    if (out[row.answer_letter] !== undefined) {
      out[row.answer_letter] += 1
    }
  })

  return out
}

export function ExamBuilderPage() {
  const { rows, totalRows } = useExamDataContext()
  const validRows = useMemo(() => rows.filter(isValidQuestion), [rows])
  const sections = useMemo(
    () => [...new Set(validRows.map((row) => row.section || '(no section)'))],
    [validRows],
  )
  const availableBySection = useMemo(() => {
    const map: Record<string, number> = {}
    sections.forEach((section) => {
      map[section] = validRows.filter((row) => (row.section || '(no section)') === section).length
    })
    return map
  }, [sections, validRows])

  const [sectionCounts, setSectionCounts] = useState<Record<string, number>>({})
  const [versions, setVersions] = useState(1)
  const [randomPick, setRandomPick] = useState(true)
  const [shuffleQ, setShuffleQ] = useState(true)
  const [shuffleChoices, setShuffleChoices] = useState(true)
  const [autoBalance, setAutoBalance] = useState(false)
  const [generated, setGenerated] = useState<QuestionRow[][]>([])
  const [meta, setMeta] = useState({
    institution: '',
    title: 'Exam',
    course: '',
    code: '',
    department: '',
    duration: '',
    totalMark: '',
    instructions:
      'Write your name and ID in the spaces provided.\nChoose the single best answer for each question.\nWrite the letter of your answer (A, B, C or D) in the answer table at the top of the first page.\nAnswers written outside the table will not be graded.\nMobile phones and other electronic devices are not allowed.',
  })
  const [layout, setLayout] = useState({
    twoColumn: false,
    compactChoices: true,
    showAnswerGrid: true,
    answersPerRow: 20,
    showPerQuestionMark: true,
    showSectionHeadings: true,
    keyMode: 'after' as 'after' | 'none',
  })
  const [note, setNote] = useState('')
  const [activePreview, setActivePreview] = useState('exam-0')
  const previewFrameRef = useRef<HTMLIFrameElement>(null)

  const selectedPerSection = (section: string): number => {
    const cap = availableBySection[section] ?? 0
    const current = sectionCounts[section]
    if (current === undefined) {
      return cap
    }
    return Math.max(0, Math.min(cap, current))
  }

  const selectedTotal = sections.reduce((sum, section) => sum + selectedPerSection(section), 0)

  const generate = () => {
    if (!selectedTotal) {
      setNote('Select at least one question across sections.')
      return
    }

    const selected: QuestionRow[] = []
    sections.forEach((section) => {
      const pool = validRows.filter((row) => (row.section || '(no section)') === section)
      const take = selectedPerSection(section)
      const picked = randomPick ? shuffleArray(pool).slice(0, take) : pool.slice(0, take)
      selected.push(...picked)
    })

    const versionsOut = Array.from({ length: versions }, () => {
      let out = selected.map((row) => ({ ...row }))

      if (shuffleQ) {
        out = shuffleArray(out)
      }

      if (shuffleChoices) {
        out = out.map((row) =>
          isLockedChoiceOrder(row) ? row : remapChoices(row, 0, (items) => shuffleArray(items)),
        )
      }

      if (autoBalance) {
        out = balanceAnswerLetters(out, 0)
      }

      return out
    })

    setGenerated(versionsOut)
    setActivePreview('exam-0')
    setNote('Exam versions generated.')
  }

  const keyCsv = useMemo(() => buildExamKeyCsv(generated), [generated])
  const keyJson = useMemo(() => buildExamKeyJson(generated), [generated])
  const fullExamCsv = useMemo(() => buildFullExamCsv(generated), [generated])
  const fullExamJson = useMemo(() => buildFullExamJson(generated), [generated])

  const previewTabs = useMemo(() => {
    if (!generated.length) {
      return []
    }

    const options = {
      metadata: meta,
      layout: {
        ...layout,
        questionOrderShuffled: shuffleQ,
      },
    }

    const tabs = generated.map((rows, versionIndex) => ({
      id: `exam-${versionIndex}`,
      label: `Version ${versionIndex + 1}`,
      html: buildStandaloneExamHtml(rows, options, versionIndex, generated.length),
    }))

    if (layout.keyMode === 'after') {
      generated.forEach((rows, versionIndex) => {
        tabs.push({
          id: `key-${versionIndex}`,
          label: `Version ${versionIndex + 1} — Answer Key`,
          html: buildStandaloneAnswerKeyHtml(rows, options, versionIndex, generated.length),
        })
      })
    }

    return tabs
  }, [generated, layout, meta, shuffleQ])

  const activePreviewTab = previewTabs.find((tab) => tab.id === activePreview) ?? previewTabs[0]
  const previewHtml = activePreviewTab?.html ?? ''

  const copy = async (value: string) => {
    if (!value) {
      return
    }
    await navigator.clipboard.writeText(value)
  }

  const downloadCsv = async () => {
    if (!keyCsv) {
      return
    }

    const filename = `${safeDownloadFilename(meta.code || meta.title)}_key.csv`
    try {
      const result = await downloadTextFile(filename, keyCsv, 'text/csv;charset=utf-8')
      setNote(`${result.message} Key CSV ready.`)
    } catch {
      setNote('Download unavailable. Use Copy key CSV instead.')
    }
  }

  const downloadKeyJson = async () => {
    if (!keyJson) {
      return
    }

    const filename = `${safeDownloadFilename(meta.code || meta.title)}_key.json`
    try {
      const result = await downloadTextFile(filename, keyJson, 'application/json;charset=utf-8')
      setNote(`${result.message} Key JSON ready.`)
    } catch {
      setNote('Download unavailable. Use Copy key JSON instead.')
    }
  }

  const downloadPrintable = async () => {
    if (!previewHtml) {
      return
    }

    const tabSuffix = safeDownloadFilename(activePreviewTab?.label ?? 'Exam')
    const filename = `${safeDownloadFilename(meta.code || meta.title)}_${tabSuffix}.html`
    try {
      const result = await downloadTextFile(filename, previewHtml, 'text/html;charset=utf-8')
      setNote(`${result.message} Printable exam ready.`)
    } catch {
      setNote('Download unavailable. Use the preview and browser print instead.')
    }
  }

  const printPreview = () => {
    const frameWindow = previewFrameRef.current?.contentWindow
    if (!frameWindow) {
      setNote('Printing is unavailable in this view.')
      return
    }

    try {
      frameWindow.focus()
      frameWindow.print()
    } catch {
      setNote('Printing is blocked by the browser. Download the HTML and print it instead.')
    }
  }

  const downloadFullExamCsv = async () => {
    if (!fullExamCsv) {
      return
    }

    const filename = `${safeDownloadFilename(meta.code || meta.title)}_exam.csv`
    try {
      const result = await downloadTextFile(filename, fullExamCsv, 'text/csv;charset=utf-8')
      setNote(`${result.message} Full exam CSV ready.`)
    } catch {
      setNote('Download unavailable. Use the Export page or copy the CSV manually.')
    }
  }

  const downloadFullExamJson = async () => {
    if (!fullExamJson) {
      return
    }

    const filename = `${safeDownloadFilename(meta.code || meta.title)}_exam.json`
    try {
      const result = await downloadTextFile(filename, fullExamJson, 'application/json;charset=utf-8')
      setNote(`${result.message} Full exam JSON ready.`)
    } catch {
      setNote('Download unavailable. Use Copy full exam JSON instead.')
    }
  }

  return (
    <section className="page-card">
      <h2>Exam Builder</h2>
      {totalRows === 0 ? (
        <EmptyState
          title="No eligible questions"
          message="Import and validate data before building exam versions."
          actionLabel="Go to Import/Edit"
        />
      ) : (
        <>
          <p className="page-note">Valid questions available: {validRows.length}</p>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Available</th>
                  <th>Pick</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((section) => (
                  <tr key={section}>
                    <td>{section}</td>
                    <td>{availableBySection[section]}</td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        max={availableBySection[section]}
                        value={selectedPerSection(section)}
                        onChange={(event) =>
                          setSectionCounts((current) => ({
                            ...current,
                            [section]: Number(event.target.value) || 0,
                          }))
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="form-grid">
            <label>
              Institution / Faculty
              <input
                value={meta.institution}
                onChange={(event) => setMeta((current) => ({ ...current, institution: event.target.value }))}
                placeholder="Optional"
              />
            </label>
            <label>
              Exam title
              <input
                value={meta.title}
                onChange={(event) => setMeta((current) => ({ ...current, title: event.target.value }))}
              />
            </label>
            <label>
              Course title
              <input
                value={meta.course}
                onChange={(event) => setMeta((current) => ({ ...current, course: event.target.value }))}
              />
            </label>
            <label>
              Course code
              <input
                value={meta.code}
                onChange={(event) => setMeta((current) => ({ ...current, code: event.target.value }))}
              />
            </label>
            <label>
              Department
              <input
                value={meta.department}
                onChange={(event) => setMeta((current) => ({ ...current, department: event.target.value }))}
              />
            </label>
            <label>
              Duration
              <input
                value={meta.duration}
                onChange={(event) => setMeta((current) => ({ ...current, duration: event.target.value }))}
                placeholder="e.g. 60 minutes"
              />
            </label>
            <label>
              Total mark
              <input
                value={meta.totalMark}
                onChange={(event) => setMeta((current) => ({ ...current, totalMark: event.target.value }))}
              />
            </label>
            <label>
              Versions
              <input
                type="number"
                min={1}
                max={8}
                value={versions}
                onChange={(event) => setVersions(Math.max(1, Math.min(8, Number(event.target.value) || 1)))}
              />
            </label>
            <label className="check-inline">
              <input type="checkbox" checked={randomPick} onChange={(event) => setRandomPick(event.target.checked)} />
              Random pick by section
            </label>
            <label className="check-inline">
              <input type="checkbox" checked={shuffleQ} onChange={(event) => setShuffleQ(event.target.checked)} />
              Shuffle questions
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={shuffleChoices}
                onChange={(event) => setShuffleChoices(event.target.checked)}
              />
              Shuffle choices
            </label>
            <label className="check-inline">
              <input type="checkbox" checked={autoBalance} onChange={(event) => setAutoBalance(event.target.checked)} />
              Auto-balance answer letters
            </label>
            <label>
              Answer key mode
              <select
                value={layout.keyMode}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    keyMode: event.target.value as 'after' | 'none',
                  }))
                }
              >
                <option value="after">Page after each version</option>
                <option value="none">No key in printable HTML</option>
              </select>
            </label>
            <label>
              Answer-table columns
              <select
                value={layout.answersPerRow}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    answersPerRow: Number(event.target.value) || 20,
                  }))
                }
              >
                <option value={10}>10 per row</option>
                <option value={15}>15 per row</option>
                <option value={20}>20 per row</option>
                <option value={25}>25 per row</option>
              </select>
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={layout.showAnswerGrid}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    showAnswerGrid: event.target.checked,
                  }))
                }
              />
              Answer table at top
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={layout.twoColumn}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    twoColumn: event.target.checked,
                  }))
                }
              />
              Two-column questions
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={layout.compactChoices}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    compactChoices: event.target.checked,
                  }))
                }
              />
              Short choices on one line
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={layout.showPerQuestionMark}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    showPerQuestionMark: event.target.checked,
                  }))
                }
              />
              Show mark per question
            </label>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={layout.showSectionHeadings}
                onChange={(event) =>
                  setLayout((current) => ({
                    ...current,
                    showSectionHeadings: event.target.checked,
                  }))
                }
              />
              Section headings
            </label>
          </div>

          <label>
            Instructions (one per line)
            <textarea
              className="editor-area"
              value={meta.instructions}
              onChange={(event) => setMeta((current) => ({ ...current, instructions: event.target.value }))}
            />
          </label>

          <div className="action-row">
            <button type="button" className="btn-primary" onClick={generate}>
              Generate exams ({selectedTotal} questions/version)
            </button>
          </div>

          {note && <p className="page-note">{note}</p>}

          {generated.length > 0 && (
            <div className="block-stack">
              <h3>Version summaries</h3>
              {generated.map((exam, i) => {
                const dist = distribution(exam)
                return (
                  <p key={`v-${i}`} className="page-note">
                    Version {i + 1}: {exam.length} questions |{' '}
                    {ANSWER_LETTERS.filter((letter) => dist[letter] > 0)
                      .map((letter) => `${letter}: ${dist[letter]}`)
                      .join(' | ')}
                  </p>
                )
              })}

              <h3>Printable preview</h3>
              <div className="preview-tabs" role="tablist" aria-label="Printable preview documents">
                {previewTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === activePreviewTab?.id}
                    className={tab.id === activePreviewTab?.id ? 'preview-tab active' : 'preview-tab'}
                    onClick={() => setActivePreview(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="action-row">
                <button type="button" className="btn-primary" onClick={downloadPrintable}>
                  Download printable HTML
                </button>
                <button type="button" onClick={printPreview}>
                  Print
                </button>
              </div>
              <iframe
                ref={previewFrameRef}
                title="Exam preview"
                srcDoc={previewHtml}
                className="preview-frame"
              />

              <h3>Answer key exports</h3>
              <label>
                Answer key CSV
                <textarea className="editor-area" value={keyCsv} readOnly />
              </label>
              <div className="action-row">
                <button type="button" onClick={() => copy(keyCsv)}>Copy key CSV</button>
                <button type="button" onClick={downloadCsv}>Download key CSV</button>
              </div>
              <label>
                Answer key JSON
                <textarea className="editor-area" value={keyJson} readOnly />
              </label>
              <div className="action-row">
                <button type="button" onClick={() => copy(keyJson)}>Copy key JSON</button>
                <button type="button" onClick={downloadKeyJson}>Download key JSON</button>
              </div>

              <h3>Full exam exports</h3>
              <label>
                Full exam CSV
                <textarea className="editor-area" value={fullExamCsv} readOnly />
              </label>
              <div className="action-row">
                <button type="button" onClick={() => copy(fullExamCsv)}>Copy full exam CSV</button>
                <button type="button" onClick={downloadFullExamCsv}>Download full exam CSV</button>
              </div>
              <label>
                Full exam JSON
                <textarea className="editor-area" value={fullExamJson} readOnly />
              </label>
              <div className="action-row">
                <button type="button" onClick={() => copy(fullExamJson)}>Copy full exam JSON</button>
                <button type="button" onClick={downloadFullExamJson}>Download full exam JSON</button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
