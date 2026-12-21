import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Clock,
  Info,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Zap,
} from 'lucide-react'
import type { Difficulty, ModeId, SessionConfig, TopicId } from '../types'
import type { Attempt, QuizSession } from '../types'
import { QUESTIONS } from '../data/questions'
import { DIFFICULTY_LABELS, TOPICS } from '../data/topics'
import {
  countMatchingQuestions,
  DIFFICULTY_ORDER,
  formatMode,
  MODES,
  MODE_BY_ID,
  TIMER_SECONDS,
} from '../lib/quiz'

interface PracticeSetupProps {
  attempts: Attempt[]
  activeSession: QuizSession | null
  onStart: (config: SessionConfig) => boolean
  onResume: () => void
  onDiscard: () => void
}

const MODE_ICONS: Record<ModeId, typeof Zap> = {
  quick: Zap,
  standard: Layers,
  full: Clock,
  drill: Target,
  smart: Sparkles,
}

type DifficultyFilter = 'all' | Difficulty

export function PracticeSetup({
  attempts,
  activeSession,
  onStart,
  onResume,
  onDiscard,
}: PracticeSetupProps) {
  const [mode, setMode] = useState<ModeId>('quick')
  const [topics, setTopics] = useState<TopicId[]>([])
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all')
  const [timed, setTimed] = useState(false)

  const config: SessionConfig = useMemo(
    () => ({
      mode,
      topics,
      difficulties: difficulty === 'all' ? [] : [difficulty],
      timed,
    }),
    [mode, topics, difficulty, timed],
  )

  const poolCount = countMatchingQuestions(config, QUESTIONS)
  const targetCount = Math.min(MODE_BY_ID[mode].count, poolCount)
  const canStart = poolCount > 0
  const difficultyLabel = difficulty === 'all' ? 'All levels' : DIFFICULTY_LABELS[difficulty]
  const topicLabel = topics.length === 0 ? 'All topics' : `${topics.length} selected`

  const toggleTopic = (topic: TopicId) => {
    setTopics((current) =>
      current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic],
    )
  }

  return (
    <div className="screen practice">
      <header className="screen-head">
        <div>
          <p className="eyebrow">Practice</p>
          <h1 id="page-title" className="page-title" tabIndex={-1}>
            Build a session that fits your gap.
          </h1>
          <p className="lede">
            Pick a format, narrow the topics if you want, and test yourself with instant
            explanations. Every question comes from the {QUESTIONS.length}-question bank.
          </p>
        </div>
      </header>

      {activeSession ? (
        <div className="resume-banner" role="status">
          <div className="resume-banner-copy">
            <span className="resume-dot" aria-hidden="true" />
            <div>
              <strong>You have a session in progress</strong>
              <span>
                {formatMode(activeSession.config.mode)} · question{' '}
                {Math.min(activeSession.index + 1, activeSession.questionIds.length)} of{' '}
                {activeSession.questionIds.length} · {Object.keys(activeSession.answers).length}{' '}
                answered
              </span>
            </div>
          </div>
          <div className="resume-banner-actions">
            <button type="button" className="btn btn-primary" onClick={onResume}>
              <Play size={16} aria-hidden="true" />
              Resume
            </button>
            <button type="button" className="btn btn-ghost" onClick={onDiscard}>
              Discard
            </button>
          </div>
        </div>
      ) : null}

      <fieldset className="fieldset-reset">
        <legend className="group-label">1 · Choose a session type</legend>
        <div className="mode-grid">
          {MODES.map((item) => {
            const Icon = MODE_ICONS[item.id]
            const selected = mode === item.id
            return (
              <label key={item.id} className={`mode-card${selected ? ' is-selected' : ''}`}>
                <input
                  className="sr-only"
                  type="radio"
                  name="session-mode"
                  value={item.id}
                  checked={selected}
                  onChange={() => setMode(item.id)}
                />
                <span className="mode-card-top">
                  <span className="mode-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <span className="mode-count">{item.count}</span>
                </span>
                <span className="mode-name">{item.name}</span>
                <span className="mode-blurb">{item.blurb}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="setup-grid">
        <section className="card setup-card" aria-labelledby="topics-label">
          <div className="setup-card-head">
            <div>
              <h2 id="topics-label" className="setup-title">
                2 · Focus topics
              </h2>
              <p className="setup-hint">
                Leave all clear to cover everything, or pick the areas you want to drill.
              </p>
            </div>
            {topics.length > 0 ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTopics([])}>
                Clear
              </button>
            ) : null}
          </div>
          <div className="chip-grid" role="group" aria-label="Focus topics">
            <button
              type="button"
              className={`chip${topics.length === 0 ? ' is-selected' : ''}`}
              aria-pressed={topics.length === 0}
              onClick={() => setTopics([])}
            >
              All topics
            </button>
            {TOPICS.map((topic) => {
              const selected = topics.includes(topic.id)
              return (
                <button
                  key={topic.id}
                  type="button"
                  className={`chip${selected ? ' is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => toggleTopic(topic.id)}
                >
                  {topic.name}
                </button>
              )
            })}
          </div>
          {mode === 'smart' ? (
            <p className="inline-note">
              <Info size={15} aria-hidden="true" />
              {attempts.length > 0
                ? 'Smart practice weights missed questions and topics under 60% more heavily within your chosen topics and level.'
                : 'With no session history yet, Smart practice behaves like a random quick check.'}
            </p>
          ) : null}
        </section>

        <section className="card setup-card" aria-labelledby="options-label">
          <h2 id="options-label" className="setup-title">
            3 · Tune the difficulty
          </h2>

          <div className="option-group">
            <span className="field-label" id="difficulty-label">
              Question level
            </span>
            <div className="segmented" role="group" aria-labelledby="difficulty-label">
              <button
                type="button"
                className={`segment${difficulty === 'all' ? ' is-selected' : ''}`}
                aria-pressed={difficulty === 'all'}
                onClick={() => setDifficulty('all')}
              >
                All levels
              </button>
              {DIFFICULTY_ORDER.map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`segment${difficulty === level ? ' is-selected' : ''}`}
                  aria-pressed={difficulty === level}
                  onClick={() => setDifficulty(level)}
                >
                  {DIFFICULTY_LABELS[level]}
                </button>
              ))}
            </div>
          </div>

          <div className="timer-row">
            <label className="switch">
              <input
                type="checkbox"
                checked={timed}
                onChange={(event) => setTimed(event.target.checked)}
              />
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              <span className="switch-copy">
                <span className="switch-title">
                  <Timer size={16} aria-hidden="true" />
                  {TIMER_SECONDS}-second timer per question
                </span>
                <span className="switch-hint">
                  Runs while a question is unanswered. When time runs out, the current selection is
                  submitted.
                </span>
              </span>
            </label>
          </div>
        </section>
      </div>

      <section className="start-bar" aria-label="Session summary">
        <div className="start-bar-copy">
          <p className="start-summary">
            {canStart ? (
              <>
                <strong>{targetCount} questions</strong>
                <span aria-hidden="true"> · </span>
                {topicLabel}
                <span aria-hidden="true"> · </span>
                {difficultyLabel}
                <span aria-hidden="true"> · </span>
                {timed ? `${TIMER_SECONDS}s timer` : 'No timer'}
              </>
            ) : (
              'No questions match this combination.'
            )}
          </p>
          <p className="start-note" role="status">
            {poolCount === 0
              ? 'Choose at least one topic or switch the level back to All levels.'
              : poolCount < MODE_BY_ID[mode].count
                ? `${poolCount} question${poolCount === 1 ? '' : 's'} match this filter, so the session will use all of them.`
                : activeSession
                  ? 'Starting a new session will replace the one in progress.'
                  : 'Explanations appear after each answer. Progress is saved in this browser.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-accent btn-lg"
          disabled={!canStart}
          onClick={() => onStart(config)}
        >
          Start session
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>

      <div className="hints-row">
        <span className="hint-item">
          <RotateCcw size={15} aria-hidden="true" />
          Press <kbd>1</kbd>–<kbd>5</kbd> to pick an answer, <kbd>Enter</kbd> to submit or continue,{' '}
          <kbd>F</kbd> to flag.
        </span>
        <span className="hint-item">
          <Sparkles size={15} aria-hidden="true" />
          Multi-select questions need the full correct set.
        </span>
      </div>
    </div>
  )
}
