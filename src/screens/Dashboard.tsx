import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  Lightbulb,
  PencilRuler,
  Play,
  Sparkles,
  Target,
} from 'lucide-react'
import { QUESTIONS } from '../data/questions'
import { RESOURCES } from '../data/resources'
import { TOPICS, TOPIC_BY_ID } from '../data/topics'
import {
  formatDate,
  formatMode,
  getBand,
  getFocusTopics,
  getLatestAttempt,
  getTopicHistory,
  MODE_BY_ID,
} from '../lib/quiz'
import type { Attempt, QuizSession } from '../types'
import { Pill, ProgressRing, TopicBar } from '../components/ui'

interface DashboardProps {
  attempts: Attempt[]
  activeSession: QuizSession | null
  onResume: () => void
  onDiscard: () => void
}

function bandTone(percent: number): 'teal' | 'accent' | 'danger' {
  if (percent >= 70) return 'teal'
  if (percent < 40) return 'danger'
  return 'accent'
}

export function Dashboard({ attempts, activeSession, onResume, onDiscard }: DashboardProps) {
  const latest = getLatestAttempt(attempts)
  const best = attempts.reduce((max, attempt) => Math.max(max, attempt.weightedPercent), 0)
  const topicHistory = getTopicHistory(attempts)
  const totalQuestions = attempts.reduce((sum, attempt) => sum + attempt.total, 0)
  const touchedTopics = Object.keys(topicHistory).length
  const latestBand = latest ? getBand(latest.weightedPercent) : null
  const focusTopics = latest ? getFocusTopics(latest, 3) : []
  const recent = attempts.slice(0, 3)
  const activeAnswered = activeSession ? Object.keys(activeSession.answers).length : 0

  return (
    <div className="screen dashboard">
      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light">Career prep · Web · Front-end · UI/UX</p>
          <h1 id="page-title" className="hero-title" tabIndex={-1}>
            Know what you know.
            <br />
            <em>Then close the gap.</em>
          </h1>
          <p className="hero-lede">
            A focused knowledge check for web, front-end and UI/UX interviews. Test yourself, see
            your topic gaps, and use the result to sharpen your CV.
          </p>
          <div className="hero-actions">
            <a className="btn btn-accent btn-lg" href="#/practice">
              <PencilRuler size={18} aria-hidden="true" />
              Start a practice session
            </a>
            {activeSession ? (
              <button type="button" className="btn btn-ghost-light btn-lg" onClick={onResume}>
                <Play size={18} aria-hidden="true" />
                Resume session
              </button>
            ) : null}
            <a className="btn btn-ghost-light btn-lg" href="#/cv">
              <FileText size={18} aria-hidden="true" />
              Open CV Studio
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <span className="hero-spark hero-spark-1" aria-hidden="true">
            CSS layout
          </span>
          <span className="hero-spark hero-spark-2" aria-hidden="true">
            Accessibility
          </span>
          <span className="hero-spark hero-spark-3" aria-hidden="true">
            UI/UX heuristics
          </span>
          <div className="hero-panel">
            {latest && latestBand ? (
              <>
                <ProgressRing
                  value={latest.weightedPercent}
                  size={176}
                  stroke={13}
                  label={`Latest prep score: ${latest.weightedPercent} percent`}
                />
                <p className="hero-panel-label">Latest prep score</p>
                <Pill tone="accent">{latestBand.label}</Pill>
                <a className="hero-panel-link" href={`#/results/${latest.id}`}>
                  View breakdown <ArrowRight size={15} aria-hidden="true" />
                </a>
              </>
            ) : (
              <>
                <div className="hero-numbers">
                  <span className="hero-big">{QUESTIONS.length}</span>
                  <span className="hero-big-label">questions</span>
                </div>
                <div className="hero-facts">
                  <span>{TOPICS.length} topics</span>
                  <span>Explanations included</span>
                  <span>CV tailoring</span>
                </div>
                <a className="hero-panel-link" href="#/practice">
                  Take your first check <ArrowRight size={15} aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {activeSession ? (
        <div className="resume-banner" role="status">
          <div className="resume-banner-copy">
            <span className="resume-dot" aria-hidden="true" />
            <div>
              <strong>Session in progress</strong>
              <span>
                Question {Math.min(activeSession.index + 1, activeSession.questionIds.length)} of{' '}
                {activeSession.questionIds.length} · {MODE_BY_ID[activeSession.config.mode].name} ·{' '}
                {activeAnswered} answered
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

      <section className="stats-grid" aria-label="Your progress at a glance">
        <div className="stat-card">
          <span className="stat-label">Latest score</span>
          <span className="stat-value">{latest ? `${latest.weightedPercent}%` : '—'}</span>
          <span className="stat-note">
            {latest && latestBand ? `${latestBand.label} · ${formatDate(latest.date)}` : 'No session yet'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Best score</span>
          <span className="stat-value">{attempts.length > 0 ? `${best}%` : '—'}</span>
          <span className="stat-note">
            {attempts.length > 0 ? 'Across all sessions' : 'Your best will appear here'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Questions answered</span>
          <span className="stat-value">{totalQuestions}</span>
          <span className="stat-note">
            {attempts.length} {attempts.length === 1 ? 'session' : 'sessions'} completed
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Topics explored</span>
          <span className="stat-value">
            {touchedTopics}
            <span className="stat-value-small"> / {TOPICS.length}</span>
          </span>
          <span className="stat-note">Weighted by difficulty</span>
        </div>
      </section>

      <section className="section-block" aria-labelledby="topic-map-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Your map</p>
            <h2 id="topic-map-title" className="section-title">
              Topic mastery
            </h2>
          </div>
          <a className="text-link" href="#/practice">
            Practise a topic <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>

        {attempts.length === 0 ? (
          <div className="empty-card">
            <div className="empty-icon" aria-hidden="true">
              <Target size={26} />
            </div>
            <div>
              <h3>No topic data yet</h3>
              <p>
                A Quick check takes about five minutes and spans all {TOPICS.length} topics. You
                will get an explanation for every answer, right or wrong.
              </p>
            </div>
            <a className="btn btn-primary" href="#/practice">
              Start a Quick check
            </a>
          </div>
        ) : (
          <div className="card topic-map">
            <div className="topic-map-grid">
              {TOPICS.map((topic) => {
                const history = topicHistory[topic.id]
                return (
                  <TopicBar
                    key={topic.id}
                    name={topic.name}
                    percent={history?.percent ?? 0}
                    detail={history ? `${history.percent}% · ${history.questions} q` : 'Not tested yet'}
                    muted={!history}
                  />
                )
              })}
            </div>
            <p className="card-footnote">
              Topic scores are averaged across your sessions and weighted by question difficulty.
              Small samples can swing a topic by a few points — use them as a guide, not a verdict.
            </p>
          </div>
        )}
      </section>

      <div className="dashboard-columns">
        <section className="section-block" aria-labelledby="next-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">Recommended next</p>
              <h2 id="next-title" className="section-title">
                Where to focus
              </h2>
            </div>
          </div>

          {latest ? (
            <div className="rec-list">
              {focusTopics.length > 0 ? (
                focusTopics.map((score) => {
                  const topic = TOPIC_BY_ID[score.topic]
                  const resource = RESOURCES[score.topic].resources[0]
                  return (
                    <article className="rec-card" key={score.topic}>
                      <div className="rec-card-head">
                        <div>
                          <span className="pill pill-neutral">
                            {score.percent}% · {score.correct}/{score.total} correct
                          </span>
                          <h3>{topic.name}</h3>
                        </div>
                        <Lightbulb size={20} aria-hidden="true" />
                      </div>
                      <p className="rec-idea">{RESOURCES[score.topic].idea}</p>
                      <a className="text-link" href={resource.url} target="_blank" rel="noreferrer">
                        <BookOpen size={15} aria-hidden="true" />
                        {resource.title}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </article>
                  )
                })
              ) : (
                <div className="empty-card">
                  <div className="empty-icon" aria-hidden="true">
                    <Sparkles size={26} />
                  </div>
                  <div>
                    <h3>No gaps to flag yet</h3>
                    <p>Try a Standard or Full mock to get a broader read on your weakest topics.</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-card">
              <div className="empty-icon" aria-hidden="true">
                <Sparkles size={26} />
              </div>
              <div>
                <h3>Finish a session to unlock recommendations</h3>
                <p>
                  After your first check, PrepWork will point you to the topics, resources, and
                  practice ideas that will move your score most.
                </p>
              </div>
              <a className="btn btn-primary" href="#/practice">
                Choose a session
              </a>
            </div>
          )}
        </section>

        <section className="section-block" aria-labelledby="recent-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">History</p>
              <h2 id="recent-title" className="section-title">
                Recent sessions
              </h2>
            </div>
            {attempts.length > 0 ? (
              <a className="text-link" href="#/history">
                View all <ArrowRight size={15} aria-hidden="true" />
              </a>
            ) : null}
          </div>

          {recent.length > 0 ? (
            <div className="session-list">
              {recent.map((attempt) => {
                const band = getBand(attempt.weightedPercent)
                return (
                  <a className="session-row" href={`#/results/${attempt.id}`} key={attempt.id}>
                    <div className="session-row-main">
                      <span className="session-mode">{formatMode(attempt.config.mode)}</span>
                      <span className="session-date">{formatDate(attempt.date)}</span>
                      <span className="session-meta">
                        {attempt.correct}/{attempt.total} correct
                      </span>
                    </div>
                    <div className="session-row-score">
                      <strong>{attempt.weightedPercent}%</strong>
                      <Pill tone={bandTone(attempt.weightedPercent)}>{band.label}</Pill>
                      <ArrowRight size={16} aria-hidden="true" />
                    </div>
                  </a>
                )
              })}
            </div>
          ) : (
            <div className="empty-card">
              <div className="empty-icon" aria-hidden="true">
                <BookOpen size={26} />
              </div>
              <div>
                <h3>Nothing here yet</h3>
                <p>Your completed sessions will be saved in this browser so you can track progress.</p>
              </div>
            </div>
          )}

          <div className="cv-teaser">
            <div className="cv-teaser-icon" aria-hidden="true">
              <FileText size={22} />
            </div>
            <div>
              <h3>Turn your result into a sharper CV</h3>
              <p>
                CV Studio emphasises your strongest assessed areas and can add a “currently
                strengthening” line — without inventing experience or printing scores.
              </p>
              <a className="text-link" href="#/cv">
                Open CV Studio <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
