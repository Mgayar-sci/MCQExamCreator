import { useMemo, useState } from 'react'
import { ANSWER_LETTERS } from '@/constants/exam'
import { EmptyState } from '@/components/common/EmptyState'
import { useExamDataContext } from '@/hooks/useExamDataContext'
import { shuffleArray } from '@/services/transform'
import type { QuestionRow } from '@/types/exam'

function choiceCount(row: QuestionRow): number {
  return ANSWER_LETTERS.filter((letter) => String(row[`choice_${letter}`]).trim()).length
}

function isValidQuestion(row: QuestionRow): boolean {
  const letter = row.answer_letter as (typeof ANSWER_LETTERS)[number]
  return ANSWER_LETTERS.includes(letter) && String(row[`choice_${letter}`]).trim() !== '' && choiceCount(row) >= 2
}

export function PracticePage() {
  const { rows, totalRows } = useExamDataContext()
  const valid = useMemo(() => rows.filter(isValidQuestion), [rows])
  const [pool, setPool] = useState<QuestionRow[]>([])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState('')
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState<QuestionRow[]>([])

  const start = () => {
    setPool(shuffleArray(valid))
    setIndex(0)
    setPicked('')
    setCorrect(0)
    setMissed([])
  }

  const restartFromMissed = () => {
    setPool(shuffleArray(missed))
    setIndex(0)
    setPicked('')
    setCorrect(0)
    setMissed([])
  }

  const question = pool[index]
  const finished = pool.length > 0 && !question

  const answer = (letter: string) => {
    if (!question || picked) {
      return
    }

    setPicked(letter)
    if (letter === question.answer_letter) {
      setCorrect((value) => value + 1)
    } else {
      setMissed((current) => [...current, question])
    }
  }

  const next = () => {
    setPicked('')
    setIndex((value) => value + 1)
  }

  return (
    <section className="page-card">
      <h2>Practice</h2>
      {totalRows === 0 ? (
        <EmptyState
          title="No questions loaded"
          message="Import data first to start practice sessions."
          actionLabel="Go to Import/Edit"
        />
      ) : valid.length === 0 ? (
        <EmptyState
          title="No valid practice questions"
          message="Practice requires at least 2 choices and a valid answer letter per question."
          actionLabel="Fix questions in Import/Edit"
        />
      ) : pool.length === 0 ? (
        <div className="block-stack">
          <p className="page-note">{valid.length} valid questions are available for practice.</p>
          <div className="action-row">
            <button type="button" className="btn-primary" onClick={start}>
              Start practice
            </button>
          </div>
        </div>
      ) : finished ? (
        <div className="block-stack">
          <p>
            Score: <strong>{correct}</strong> / {pool.length}
          </p>
          {missed.length > 0 && (
            <>
              <p className="warn-text">Missed questions ({missed.length}):</p>
              <ul>
                {missed.map((row, i) => (
                  <li key={`${row.printIndex}-${i}`}>{row.question}</li>
                ))}
              </ul>
            </>
          )}
          <div className="action-row">
            <button type="button" className="btn-primary" onClick={start}>
              Practice all again
            </button>
            <button type="button" onClick={restartFromMissed} disabled={!missed.length}>
              Retry missed
            </button>
          </div>
        </div>
      ) : (
        <div className="block-stack">
          <p className="page-note">
            Question {index + 1} of {pool.length} | Correct so far: {correct}
          </p>
          <p>
            <strong>{question.question}</strong>
          </p>
          <div className="block-stack">
            {ANSWER_LETTERS.filter((letter) => String(question[`choice_${letter}`]).trim()).map((letter) => {
              const isCorrect = picked && letter === question.answer_letter
              const isWrongPick = picked && letter === picked && picked !== question.answer_letter
              const className = isCorrect ? 'opt right' : isWrongPick ? 'opt wrong' : 'opt'

              return (
                <button key={letter} type="button" className={className} onClick={() => answer(letter)}>
                  {letter}. {question[`choice_${letter}`]}
                </button>
              )
            })}
          </div>
          {picked && (
            <div className="action-row">
              <button type="button" className="btn-primary" onClick={next}>
                {index + 1 < pool.length ? 'Next question' : 'Finish'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
