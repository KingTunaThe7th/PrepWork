import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lightbulb,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { QUESTION_BY_ID } from '../data/questions'
import { RESOURCES } from '../data/resources'
import { TOPIC_BY_ID } from '../data/topics'
import {
  buildWeakRetryConfig,
  formatDate,
  formatDuration,
  formatMode,
  getBand,
  getFocusTopics,
  getWeakTopics,
} from '../lib/quiz'
import type { Attempt, Question } from '../types'
import { Pill, ProgressRing, TopicBar } from '../components/ui'

interface ResultsProps {
  attempt: Attempt | null
  onRetryWeak: (attempt: Attempt) => void
}

type ReviewFilter = 'all' | 'missed' | 'flagged'

function bandTone(percent: number): 'teal' | 'accent' | 'danger' {
  if (percent >= 70) return 'teal'
  if (percent < 40) return 'danger'
  return 'accent'
}

function formatSelected(question: Question, ids: string[]): string {
  if (ids.length === 0) return 'No answer selected'
  return question.options
    .map((option, index) => ({ option, letter: String.fromCharCode(65 + index) }))
    .filter(({ option }) => ids.includes(option.id))
    .map(({ option, letter }) => `${letter}. ${option.text}`)
    .join(' · ')
}

export function Results({ attempt, onRetryWeak }: ResultsProps) {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all')

  if (!attempt) {
    return (
      <div className="screen results">
        <header className="screen-head">
          <div>
            <p className="eyebrow">Results</p>
            <h1 id="page-title" className="page-title" tabIndex={-1}>
              No session to show yet.
            </h1>
            <p className="lede">
              Finish a practice session and its score, topic breakdown, and answer review will
              appear here.
            </p>
          </div>
        </header>
        <div className="empty-card">
          <div className="empty-icon" aria-hidden="true">
            <BookOpen size={26} />
          </div>
          <div>
            <h3>Results live here after your first session</h3>
            <p>Choose a Quick check or a topic drill, and every answer comes with an explanation.</p>
          </div>
          <a className="btn btn-primary" href="#/practice">
            Start practising
          </a>
        </div>
      </div>
    )
  }

  const band = getBand(attempt.weightedPercent)
  const focusTopics = getFocusTopics(attempt, 3)
  const weakTopics = getWeakTopics(attempt)
  const strengths = attempt.topics
    .filter((score) => score.total > 0 && score.percent >= 60)
    .sort((a, b) => b.percent - a.percent)
  const sortedTopics = [...attempt.topics].sort((a, b) => b.percent - a.percent)
  const missedCount = attempt.answers.filter((answer) => !answer.correct).length
  const flaggedCount = attempt.answers.filter((answer) => answer.flagged).length
  const reviewItems = attempt.answers
    .map((answer, index) => ({ answer, index, question: QUESTION_BY_ID[answer.questionId] }))
    .filter((item): item is { answer: (typeof attempt.answers)[number]; index: number; question: Question } =>
      Boolean(item.question),
    )
  const visibleReview = reviewItems.filter(({ answer }) => {
    if (reviewFilter === 'missed') return !answer.correct
    if (reviewFilter === 'flagged') return answer.flagged
    return true
  })
  const retryConfig = buildWeakRetryConfig(attempt)
  const retryLabel =
    weakTopics.length > 0
      ? `Retry ${weakTopics.length} weak ${weakTopics.length === 1 ? 'topic' : 'topics'}`
      : retryConfig.topics[0]
        ? `Practise ${TOPIC_BY_ID[retryConfig.topics[0]].shortName}`
        : 'Start a new session'

  return (
    <div className="screen results">
      <header className="screen-head">
        <div>
          <p className="eyebrow">
            Results · {formatMode(attempt.config.mode)} · {formatDate(attempt.date)}
          </p>
          <h1 id="page-title" className="page-title" tabIndex={-1}>
            Here’s where you stand.
          </h1>
          <p className="lede">
            {attempt.correct} of {attempt.total} correct. Use the breakdown to decide what to
            practise next — then carry the strengths into CV Studio.
          </p>
        </div>
        <div className="head-actions">
          <a className="btn btn-secondary" href="#/practice">
            <RefreshCw size={16} aria-hidden="true" />
            New session
          </a>
        </div>
      </header>

      <section className="results-hero" aria-label="Score summary">
        <div className="results-ring">
          <ProgressRing
            value={attempt.weightedPercent}
            size={188}
            stroke={14}
            label={`Weighted score ${attempt.weightedPercent} percent`}
          />
          <Pill tone={bandTone(attempt.weightedPercent)}>{band.label}</Pill>
        </div>
        <div className="results-hero-copy">
          <h2 className="results-band">{band.label}</h2>
          <p className="results-tagline">{band.tagline}</p>
          <dl className="results-stats">
            <div>
              <dt>Weighted score</dt>
              <dd>{attempt.weightedPercent}%</dd>
            </div>
            <div>
              <dt>Correct</dt>
              <dd>
                {attempt.correct} / {attempt.total}
              </dd>
            </div>
            <div>
              <dt>Raw score</dt>
              <dd>{attempt.rawPercent}%</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{formatDuration(attempt.durationMs)}</dd>
            </div>
          </dl>
          <p className="results-note">
            Weighted score gives intermediate questions 1.25× and advanced questions 1.5× the
            weight of foundation questions. Raw score is simply correct ÷ total.
          </p>
        </div>
        <div className="results-hero-actions">
          <button type="button" className="btn btn-accent" onClick={() => onRetryWeak(attempt)}>
            {retryLabel}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <a className="btn btn-ghost-light" href="#/cv">
            <FileText size={17} aria-hidden="true" />
            Tailor my CV with this result
          </a>
          <a className="btn btn-ghost-light" href="#/history">
            All sessions
          </a>
        </div>
      </section>

      <div className="results-columns">
        <section className="card" aria-labelledby="breakdown-title">
          <div className="section-head section-head-tight">
            <div>
              <p className="eyebrow">Breakdown</p>
              <h2 id="breakdown-title" className="section-title">
                Topic performance
              </h2>
            </div>
          </div>
          <div className="topic-list">
            {sortedTopics.map((score) => (
              <TopicBar
                key={score.topic}
                name={TOPIC_BY_ID[score.topic].name}
                percent={score.percent}
                detail={`${score.percent}% · ${score.correct}/${score.total} correct`}
              />
            ))}
          </div>
          <p className="card-footnote">
            Topic percentages are also weighted by difficulty. A single question can move a topic
            score sharply, so read them alongside the counts.
          </p>
        </section>

        <div className="results-side">
          <section className="card strength-card" aria-labelledby="strengths-title">
            <div className="section-head section-head-tight">
              <div>
                <p className="eyebrow">Keep doing</p>
                <h2 id="strengths-title" className="section-title">
                  Strengths
                </h2>
              </div>
            </div>
            {strengths.length > 0 ? (
              <ul className="strength-list">
                {strengths.map((score) => (
                  <li key={score.topic}>
                    <span>{TOPIC_BY_ID[score.topic].name}</span>
                    <span className="strength-score">{score.percent}%</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-copy">
                No topic reached 60% this time. That is useful information — the recommendations
                below show exactly where to start.
              </p>
            )}
          </section>

          <section className="card focus-card" aria-labelledby="focus-title">
            <div className="section-head section-head-tight">
              <div>
                <p className="eyebrow">Close next</p>
                <h2 id="focus-title" className="section-title">
                  Focus areas
                </h2>
              </div>
            </div>
            {weakTopics.length > 0 ? (
              <ul className="focus-list">
                {weakTopics.map((score) => (
                  <li key={score.topic}>
                    <span>{TOPIC_BY_ID[score.topic].name}</span>
                    <span className="focus-score">
                      {score.percent}% · {score.correct}/{score.total}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-copy">
                Nothing under 60% in this session. Try a broader mock or a higher difficulty to
                find the next edge.
              </p>
            )}
          </section>
        </div>
      </div>

      <section className="section-block" aria-labelledby="recommendations-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Recommended next</p>
            <h2 id="recommendations-title" className="section-title">
              Turn weak spots into talking points
            </h2>
          </div>
        </div>
        <div className="rec-grid">
          {focusTopics.map((score) => {
            const topic = TOPIC_BY_ID[score.topic]
            const { idea, resources } = RESOURCES[score.topic]
            return (
              <article className="rec-card rec-card-wide" key={score.topic}>
                <div className="rec-card-head">
                  <div>
                    <span className="pill pill-neutral">
                      {score.percent}% · {score.correct}/{score.total} correct
                    </span>
                    <h3>{topic.name}</h3>
                  </div>
                  <Lightbulb size={20} aria-hidden="true" />
                </div>
                <p className="rec-idea">{idea}</p>
                <ul className="resource-list">
                  {resources.map((resource) => (
                    <li key={resource.url}>
                      <a className="text-link" href={resource.url} target="_blank" rel="noreferrer">
                        <BookOpen size={15} aria-hidden="true" />
                        {resource.title}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                      <span className="resource-kind">{resource.kind}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section-block" aria-labelledby="review-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Review</p>
            <h2 id="review-title" className="section-title">
              Every question, explained
            </h2>
          </div>
          <div className="segmented segmented-small" role="group" aria-label="Filter answers">
            {(
              [
                ['all', `All ${reviewItems.length}`],
                ['missed', `Missed ${missedCount}`],
                ['flagged', `Flagged ${flaggedCount}`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`segment${reviewFilter === value ? ' is-selected' : ''}`}
                aria-pressed={reviewFilter === value}
                onClick={() => setReviewFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visibleReview.length === 0 ? (
          <div className="empty-card">
            <div className="empty-icon" aria-hidden="true">
              <CheckCircle2 size={26} />
            </div>
            <div>
              <h3>{reviewFilter === 'missed' ? 'No missed questions' : 'No flagged questions'}</h3>
              <p>
                {reviewFilter === 'missed'
                  ? 'Clean sweep. Switch to All to revisit the explanations anyway.'
                  : 'Flag questions during a session when you want to come back to them here.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="review-list">
            {visibleReview.map(({ answer, index, question }) => (
              <details
                className={`review-item${answer.correct ? ' is-correct' : ' is-wrong'}`}
                key={answer.questionId}
              >
                <summary>
                  <span className="review-status" aria-hidden="true">
                    {answer.correct ? <CheckCircle2 size={19} /> : <XCircle size={19} />}
                  </span>
                  <span className="review-summary-main">
                    <span className="review-index">
                      Q{index + 1} · {TOPIC_BY_ID[question.topic].shortName}
                    </span>
                    <span className="review-prompt">{question.prompt}</span>
                  </span>
                  <span className="review-badges">
                    {answer.flagged ? <Pill tone="accent">Flagged</Pill> : null}
                    {answer.timedOut ? <Pill tone="neutral">Timed out</Pill> : null}
                    <span className={`review-verdict${answer.correct ? ' is-correct' : ' is-wrong'}`}>
                      {answer.correct ? 'Correct' : 'Missed'}
                    </span>
                  </span>
                </summary>
                <div className="review-body">
                  <p className="review-answer-line">
                    <strong>Your answer:</strong> {formatSelected(question, answer.selected)}
                  </p>
                  <p className="review-answer-line">
                    <strong>Correct answer:</strong> {formatSelected(question, question.correct)}
                  </p>
                  <p className="review-explanation">{question.explanation}</p>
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
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <p className="screen-footnote">
        PrepWork is a study aid, not a certification. Scores reflect this question set; use the
        explanations and references to go deeper.
      </p>
    </div>
  )
}
