import { useMemo, useState } from 'react'
import { ANSWER_LETTERS } from '@/constants/exam'
import { EmptyState } from '@/components/common/EmptyState'
import { useExamDataContext } from '@/hooks/useExamDataContext'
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
  const [note, setNote] = useState('')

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
    setNote('Exam versions generated.')
  }

  const keyCsv = useMemo(() => {
    if (!generated.length) {
      return ''
    }

    const lines = ['version,number,answer_letter,printIndex,section']
    generated.forEach((exam, versionIndex) => {
      exam.forEach((row, questionIndex) => {
        lines.push(
          [
            versionIndex + 1,
            questionIndex + 1,
            row.answer_letter,
            row.printIndex,
            `"${String(row.section || '').replace(/"/g, '""')}"`,
          ].join(','),
        )
      })
    })

    return lines.join('\n')
  }, [generated])

  const copy = async (value: string) => {
    if (!value) {
      return
    }
    await navigator.clipboard.writeText(value)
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
          </div>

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

              <h3>Answer key CSV</h3>
              <textarea className="editor-area" value={keyCsv} readOnly />
              <div className="action-row">
                <button type="button" className="btn-primary" onClick={() => copy(keyCsv)}>
                  Copy key CSV
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
