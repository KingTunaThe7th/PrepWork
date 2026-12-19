import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Flag,
  LogOut,
  Timer,
  X,
  XCircle,
} from 'lucide-react'
import { QUESTION_BY_ID } from '../data/questions'
import { TOPIC_BY_ID, DIFFICULTY_LABELS } from '../data/topics'
import { isAnswerCorrect, MODE_BY_ID, TIMER_SECONDS } from '../lib/quiz'
import type { AnswerRecord, Question, QuizSession } from '../types'
import { Brand, Pill } from '../components/ui'
import { ConfirmDialog } from '../components/ConfirmDialog'

interface QuizRunnerProps {
  session: QuizSession
  onAnswer: (answer: AnswerRecord) => void
  onToggleFlag: (questionId: string) => void
  onAdvance: (nextIndex: number) => void
  onFinish: () => void
  onExit: () => void
}

export function QuizRunner({
  session,
  onAnswer,
  onToggleFlag,
  onAdvance,
  onFinish,
  onExit,
}: QuizRunnerProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const total = session.questionIds.length
  const question = QUESTION_BY_ID[session.questionIds[session.index]]
  const modeInfo = MODE_BY_ID[session.config.mode]

  if (!question) {
    return (
      <div className="quiz-shell">
        <header className="quiz-topbar">
          <Brand />
        </header>
        <main id="main-content" className="quiz-main" tabIndex={-1}>
          <div className="card empty-card">
            <div>
              <h1 className="section-title">This session could not be loaded</h1>
              <p>The saved session is incomplete. Start a new one from Practice.</p>
            </div>
            <a className="btn btn-primary" href="#/practice">
              Go to Practice
            </a>
          </div>
        </main>
      </div>
    )
  }

  const isLast = session.index + 1 >= total
  const existingAnswer = session.answers[question.id]
  const progressPercent = Math.round(((session.index + 1) / total) * 100)
  const handleNext = () => {
    if (isLast) onFinish()
    else onAdvance(session.index + 1)
  }

  return (
    <div className="quiz-shell">
      <header className="quiz-topbar">
        <Brand />
        <div className="quiz-topbar-meta" aria-hidden={confirmOpen}>
          <span className="pill pill-neutral">{modeInfo.name}</span>
          <span className="quiz-count">
            Question <strong>{session.index + 1}</strong> of {total}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setConfirmOpen(true)}
        >
          <LogOut size={16} aria-hidden="true" />
          Exit
        </button>
      </header>

      <main id="main-content" className="quiz-main" tabIndex={-1}>
        <div className="quiz-progress-wrap">
          <div className="progress-track" role="progressbar" aria-label="Session progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={session.index + 1}>
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <QuestionView
          key={question.id}
          question={question}
          questionNumber={session.index + 1}
          total={total}
          timed={session.config.timed}
          paused={confirmOpen}
          flagged={session.flags.includes(question.id)}
          existingAnswer={existingAnswer}
          isLast={isLast}
          onAnswer={onAnswer}
          onToggleFlag={() => onToggleFlag(question.id)}
          onNext={handleNext}
        />
      </main>

      {confirmOpen ? (
        <ConfirmDialog
          title="Leave this session?"
          cancelLabel="Keep going"
          confirmLabel="Save & exit"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={onExit}
        >
          <p>
            Your progress is saved in this browser. You can resume from the dashboard, or start a
            fresh session later from Practice.
          </p>
        </ConfirmDialog>
      ) : null}
    </div>
  )
}

interface QuestionViewProps {
  question: Question
  questionNumber: number
  total: number
  timed: boolean
  paused: boolean
  flagged: boolean
  existingAnswer?: AnswerRecord
  isLast: boolean
  onAnswer: (answer: AnswerRecord) => void
  onToggleFlag: () => void
  onNext: () => void
}

function QuestionView({
  question,
  questionNumber,
  total,
  timed,
  paused,
  flagged,
  existingAnswer,
  isLast,
  onAnswer,
  onToggleFlag,
  onNext,
}: QuestionViewProps) {
  const [selected, setSelected] = useState<string[]>(() => existingAnswer?.selected ?? [])
  const [result, setResult] = useState<AnswerRecord | null>(() => existingAnswer ?? null)
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS)
  const submitted = result !== null

  const headingRef = useRef<HTMLHeadingElement>(null)
  const explanationRef = useRef<HTMLElement>(null)
  const startedRef = useRef<number | null>(null)
  const remainingRef = useRef(TIMER_SECONDS * 1000)
  const selectedRef = useRef(selected)
  const submittedRef = useRef(submitted)
  const flaggedRef = useRef(flagged)
  const onAnswerRef = useRef(onAnswer)
  const submitAnswerRef = useRef<(timedOut: boolean) => void>(() => {})
  const nextRef = useRef(onNext)
  const flagRef = useRef(onToggleFlag)
  const selectRef = useRef<(optionId: string) => void>(() => {})

  const handleSelect = (optionId: string) => {
    if (submittedRef.current) return
    setSelected((previous) => {
      if (question.type === 'multiple') {
        return previous.includes(optionId)
          ? previous.filter((id) => id !== optionId)
          : [...previous, optionId]
      }
      return [optionId]
    })
  }

  const submitAnswer = (timedOut: boolean) => {
    if (submittedRef.current) return
    const current = [...selectedRef.current]
    const elapsed = Math.max(0, Date.now() - (startedRef.current ?? Date.now()))
    const timeMs = timed
      ? Math.min(TIMER_SECONDS * 1000, timedOut ? TIMER_SECONDS * 1000 : elapsed)
      : elapsed
    const answer: AnswerRecord = {
      questionId: question.id,
      selected: current,
      correct: isAnswerCorrect(question, current),
      flagged: flaggedRef.current,
      timedOut,
      timeMs,
    }
    submittedRef.current = true
    setResult(answer)
    onAnswerRef.current(answer)
  }

  // Keep the latest render's values reachable from long-lived listeners.
  useEffect(() => {
    selectedRef.current = selected
    submittedRef.current = submitted
    flaggedRef.current = flagged
    onAnswerRef.current = onAnswer
    submitAnswerRef.current = submitAnswer
    nextRef.current = onNext
    flagRef.current = onToggleFlag
    selectRef.current = handleSelect
  })

  // Countdown timer: pauses while the exit dialog is open and resets per question.
  useEffect(() => {
    if (!timed || submitted || paused) return
    const deadline = Date.now() + remainingRef.current
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, deadline - Date.now())
      remainingRef.current = remaining
      setSecondsLeft(Math.ceil(remaining / 1000))
      if (remaining <= 0) {
        window.clearInterval(interval)
        submitAnswerRef.current(true)
      }
    }, 200)
    return () => {
      window.clearInterval(interval)
      remainingRef.current = Math.max(0, deadline - Date.now())
    }
  }, [timed, submitted, paused, question.id])

  // Move focus to the new prompt on mount, or to the explanation after submitting.
  useEffect(() => {
    startedRef.current = Date.now()
    if (existingAnswer) explanationRef.current?.focus()
    else headingRef.current?.focus()
    // Only on mount: subsequent questions remount via key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (result) explanationRef.current?.focus()
  }, [result])

  // Keyboard shortcuts: 1–5 select, Enter submits/continues, F flags.
  useEffect(() => {
    if (paused) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName ?? ''
      const isTextEntry =
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable) ||
        (tag === 'INPUT' && !['radio', 'checkbox'].includes((target as HTMLInputElement).type))
      if (isTextEntry) return

      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault()
        flagRef.current()
        return
      }
      if (/^[1-9]$/.test(event.key)) {
        const option = question.options[Number(event.key) - 1]
        if (!option || submittedRef.current) return
        event.preventDefault()
        selectRef.current(option.id)
        return
      }
      if (event.key === 'Enter') {
        if (tag === 'BUTTON' || tag === 'A') return
        event.preventDefault()
        if (submittedRef.current) {
          nextRef.current()
        } else if (selectedRef.current.length > 0) {
          submitAnswerRef.current(false)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [paused, question.options])

  const letters = question.options.map((_, index) => String.fromCharCode(65 + index))
  const answerLetters = (ids: string[]): string => {
    const ordered = question.options
      .map((option, index) => (ids.includes(option.id) ? letters[index] : null))
      .filter((letter): letter is string => letter !== null)
    return ordered.length > 0 ? ordered.join(', ') : 'none'
  }

  const typeLabel =
    question.type === 'multiple'
      ? 'Select all that apply'
      : question.type === 'boolean'
        ? 'True or false'
        : 'Single choice'
  const legendText =
    question.type === 'multiple'
      ? 'Select all that apply'
      : question.type === 'boolean'
        ? 'Choose true or false'
        : 'Choose one answer'

  const optionClass = (optionId: string): string => {
    const classes = ['option']
    const isSelected = selected.includes(optionId)
    const isCorrectOption = question.correct.includes(optionId)
    if (isSelected) classes.push('is-selected')
    if (submitted) {
      classes.push('is-locked')
      if (isCorrectOption) classes.push('is-correct')
      if (isSelected && !isCorrectOption) classes.push('is-wrong')
    }
    return classes.join(' ')
  }

  const optionTag = (optionId: string): string | null => {
    if (!submitted) return null
    const isSelected = selected.includes(optionId)
    const isCorrectOption = question.correct.includes(optionId)
    if (isSelected && isCorrectOption) return 'Your choice · correct'
    if (isCorrectOption) return 'Correct option'
    if (isSelected) return 'Your choice · incorrect'
    return null
  }

  const feedbackTitle = result
    ? result.timedOut
      ? result.correct
        ? 'Correct — right at the buzzer'
        : "Time's up"
      : result.correct
        ? 'Correct'
        : 'Not quite'
    : ''
  const feedbackNote = result
    ? result.timedOut
      ? result.selected.length === 0
        ? 'The timer ran out before you picked an answer. Lock in the reasoning below for next time.'
        : 'The timer ran out, so your current selection was submitted.'
      : result.correct
        ? 'Well reasoned. Read why below, then keep going.'
        : 'Read the explanation — the next question is a fresh start.'
    : ''

  return (
    <article className="question-card" aria-labelledby="quiz-question-heading">
      <header className="question-head">
        <div className="question-tags">
          <Pill tone="ink">{TOPIC_BY_ID[question.topic].name}</Pill>
          <Pill>{DIFFICULTY_LABELS[question.difficulty]}</Pill>
          <Pill>{typeLabel}</Pill>
        </div>
        <div className="question-tools">
          {timed && !submitted ? (
            <span
              className={`timer-pill${secondsLeft <= 10 ? ' is-low' : ''}`}
              aria-label={`Time remaining: ${secondsLeft} seconds`}
            >
              <Timer size={15} aria-hidden="true" />
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </span>
          ) : null}
          <button
            type="button"
            className={`flag-btn${flagged ? ' is-flagged' : ''}`}
            aria-pressed={flagged}
            onClick={() => flagRef.current()}
          >
            <Flag size={15} aria-hidden="true" />
            {flagged ? 'Flagged' : 'Flag for review'}
          </button>
        </div>
      </header>

      <p className="question-count-mobile">
        Question {questionNumber} of {total}
      </p>

      <h1 id="quiz-question-heading" ref={headingRef} tabIndex={-1} className="question-prompt">
        {question.prompt}
      </h1>

      {question.code ? (
        <pre
          className="code-block"
          tabIndex={0}
          aria-label={`Code sample${question.codeLanguage ? ` (${question.codeLanguage})` : ''}`}
        >
          <code>{question.code}</code>
        </pre>
      ) : null}

      <fieldset className="options-fieldset" disabled={submitted}>
        <legend className="sr-only">{legendText}</legend>
        <div className="options-list">
          {question.options.map((option, index) => {
            const isSelected = selected.includes(option.id)
            const isCorrectOption = question.correct.includes(option.id)
            const tag = optionTag(option.id)
            return (
              <label key={option.id} className={optionClass(option.id)}>
                <input
                  className="option-input sr-only"
                  type={question.type === 'multiple' ? 'checkbox' : 'radio'}
                  name={`question-${question.id}`}
                  value={option.id}
                  checked={isSelected}
                  disabled={submitted}
                  onChange={() => handleSelect(option.id)}
                />
                <span className="option-letter" aria-hidden="true">
                  {letters[index]}
                </span>
                <span className="option-body">
                  <span className="option-text">{option.text}</span>
                  {tag ? (
                    <span className="option-tag" aria-hidden="true">
                      {tag}
                    </span>
                  ) : null}
                </span>
                {submitted ? (
                  isCorrectOption ? (
                    <Check className="option-mark is-correct" size={20} aria-hidden="true" />
                  ) : isSelected ? (
                    <X className="option-mark is-wrong" size={20} aria-hidden="true" />
                  ) : null
                ) : null}
              </label>
            )
          })}
        </div>
      </fieldset>

      {!submitted ? (
        <p className="question-hint">
          {question.type === 'multiple'
            ? 'Select every correct option, then submit. Partial selections score as incorrect.'
            : 'Select one answer, then submit.'}{' '}
          <span className="hint-keys">
            Keys <kbd>1</kbd>–<kbd>{Math.min(question.options.length, 9)}</kbd> select ·{' '}
            <kbd>Enter</kbd> submits · <kbd>F</kbd> flags
          </span>
        </p>
      ) : null}

      {result ? (
        <section
          ref={explanationRef}
          tabIndex={-1}
          className={`explanation${result.correct ? ' is-correct' : ' is-incorrect'}`}
          aria-labelledby="explanation-title"
        >
          <div className="explanation-head">
            <span className="explanation-icon" aria-hidden="true">
              {result.correct ? <CheckCircle2 size={26} /> : <XCircle size={26} />}
            </span>
            <div>
              <h2 id="explanation-title" className="explanation-title" role="status">
                {feedbackTitle}
              </h2>
              <p className="explanation-note">{feedbackNote}</p>
            </div>
          </div>
          <p className="answer-key">
            <span>
              <strong>Correct:</strong> {answerLetters(question.correct)}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong>You chose:</strong> {answerLetters(result.selected)}
              {result.selected.length === 0 && result.timedOut ? ' (time ran out)' : ''}
            </span>
          </p>
          <p className="explanation-text">{question.explanation}</p>
          {question.reference ? (
            <a
              className="explanation-link"
              href={question.reference.url}
              target="_blank"
              rel="noreferrer"
            >
              Read more: {question.reference.label}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : null}
        </section>
      ) : null}

      <footer className="question-actions">
        {!submitted ? (
          <>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={selected.length === 0}
              onClick={() => submitAnswerRef.current(false)}
            >
              Submit answer
            </button>
            {selected.length === 0 ? (
              <span className="action-hint">Pick an option to submit.</span>
            ) : (
              <span className="action-hint">
                {selected.length} selected · press <kbd>Enter</kbd> to submit
              </span>
            )}
          </>
        ) : (
          <>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => nextRef.current()}>
              {isLast ? 'See results' : 'Next question'}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <span className="action-hint">
              press <kbd>Enter</kbd> to continue
            </span>
          </>
        )}
      </footer>
    </article>
  )
}
