import { useState } from 'react'
import { ArrowRight, BookOpen, CalendarClock, PencilRuler, Trash2 } from 'lucide-react'
import { TOPIC_BY_ID } from '../data/topics'
import { describeTopics, formatDate, formatDuration, formatMode, getBand } from '../lib/quiz'
import type { Attempt } from '../types'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Pill, TopicBar } from '../components/ui'

interface HistoryProps {
  attempts: Attempt[]
  onClearAll: () => void
}

function bandTone(percent: number): 'teal' | 'accent' | 'danger' {
  if (percent >= 70) return 'teal'
  if (percent < 40) return 'danger'
  return 'accent'
}

export function History({ attempts, onClearAll }: HistoryProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  const best = attempts.reduce((max, attempt) => Math.max(max, attempt.weightedPercent), 0)
  const average =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.weightedPercent, 0) / attempts.length)
      : 0

  return (
    <div className="screen history">
      <header className="screen-head">
        <div>
          <p className="eyebrow">History</p>
          <h1 id="page-title" className="page-title" tabIndex={-1}>
            Every attempt, on the record.
          </h1>
          <p className="lede">
            Your last {attempts.length} {attempts.length === 1 ? 'session is' : 'sessions are'} saved
            in this browser. Reopen any result to review answers or tailor your CV.
          </p>
        </div>
        <div className="head-actions">
          <a className="btn btn-primary" href="#/practice">
            <PencilRuler size={16} aria-hidden="true" />
            New session
          </a>
        </div>
      </header>

      {attempts.length === 0 ? (
        <div className="empty-card">
          <div className="empty-icon" aria-hidden="true">
            <CalendarClock size={26} />
          </div>
          <div>
            <h2 className="section-title">No sessions saved yet</h2>
            <p>
              Complete a practice session and it will be logged here with its score, topic
              breakdown, and full answer review. Nothing leaves this browser.
            </p>
          </div>
          <a className="btn btn-primary" href="#/practice">
            Start practising
          </a>
        </div>
      ) : (
        <>
          <section className="stats-grid stats-grid-3" aria-label="History summary">
            <div className="stat-card">
              <span className="stat-label">Sessions completed</span>
              <span className="stat-value">{attempts.length}</span>
              <span className="stat-note">Saved in this browser</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Best weighted score</span>
              <span className="stat-value">{best}%</span>
              <span className="stat-note">{getBand(best).label}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Average score</span>
              <span className="stat-value">{average}%</span>
              <span className="stat-note">Across all attempts</span>
            </div>
          </section>

          <section className="section-block" aria-labelledby="attempts-title">
            <div className="section-head">
              <div>
                <p className="eyebrow">Attempts</p>
                <h2 id="attempts-title" className="section-title">
                  Saved sessions
                </h2>
              </div>
            </div>
            <ol className="history-list">
              {attempts.map((attempt) => {
                const band = getBand(attempt.weightedPercent)
                const topTopics = [...attempt.topics]
                  .filter((score) => score.total > 0)
                  .sort((a, b) => b.percent - a.percent)
                  .slice(0, 2)
                return (
                  <li key={attempt.id}>
                    <a className="history-row" href={`#/results/${attempt.id}`}>
                      <div className="history-main">
                        <span className="history-mode">{formatMode(attempt.config.mode)}</span>
                        <span className="history-date">{formatDate(attempt.date)}</span>
                        <span className="history-meta">
                          {describeTopics(attempt.config.topics)} ·{' '}
                          {attempt.config.timed ? '45s timer' : 'Untimed'} ·{' '}
                          {formatDuration(attempt.durationMs)}
                        </span>
                      </div>
                      <div className="history-topics" aria-label="Strongest topics in this attempt">
                        {topTopics.map((score) => (
                          <span className="history-topic" key={score.topic}>
                            {TOPIC_BY_ID[score.topic].shortName}{' '}
                            <strong>{score.percent}%</strong>
                          </span>
                        ))}
                      </div>
                      <div className="history-score">
                        <span className="history-percent">{attempt.weightedPercent}%</span>
                        <Pill tone={bandTone(attempt.weightedPercent)}>{band.label}</Pill>
                        <span className="history-correct">
                          {attempt.correct}/{attempt.total} correct
                        </span>
                      </div>
                      <ArrowRight className="history-arrow" size={18} aria-hidden="true" />
                    </a>
                  </li>
                )
              })}
            </ol>
          </section>
        </>
      )}

      <section className="history-foot" aria-label="Score history chart">
        {attempts.length > 0 ? (
          <div className="card history-chart">
            <div className="section-head section-head-tight">
              <div>
                <p className="eyebrow">Trend</p>
                <h2 className="section-title">Score over time</h2>
              </div>
              <span className="card-footnote">Oldest → newest weighted score</span>
            </div>
            <div className="topic-list">
              {[...attempts]
                .reverse()
                .slice(-8)
                .map((attempt, index) => (
                  <TopicBar
                    key={attempt.id}
                    name={`Attempt ${index + 1} · ${formatMode(attempt.config.mode)}`}
                    percent={attempt.weightedPercent}
                    detail={`${attempt.weightedPercent}%`}
                  />
                ))}
            </div>
          </div>
        ) : (
          <div className="compact-empty">
            <BookOpen size={18} aria-hidden="true" />
            <p>Sessions are stored locally. Clearing your browser data removes them.</p>
          </div>
        )}

        <div className="history-danger">
          <div>
            <h2 className="control-title">Reset saved data</h2>
            <p className="muted-copy">
              Removes every attempt, any session in progress, your uploaded CV, and your CV contact
              fields from this browser. Your theme preference is kept.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Clear all saved data
          </button>
        </div>
      </section>

      {confirmOpen ? (
        <ConfirmDialog
          title="Clear all saved data?"
          cancelLabel="Keep my data"
          confirmLabel="Clear everything"
          tone="danger"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            onClearAll()
            setConfirmOpen(false)
          }}
        >
          <p>
            This deletes all {attempts.length} saved {attempts.length === 1 ? 'session' : 'sessions'},
            any in-progress session, your uploaded CV, and your CV contact fields from this browser.
            It cannot be undone.
          </p>
        </ConfirmDialog>
      ) : null}
    </div>
  )
}
