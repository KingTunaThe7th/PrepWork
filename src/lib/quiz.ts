import { QUESTION_BY_ID } from '../data/questions'
import { TOPIC_BY_ID, TOPIC_IDS } from '../data/topics'
import type {
  AnswerRecord,
  Attempt,
  Difficulty,
  ModeId,
  Question,
  QuizSession,
  SessionConfig,
  TopicId,
  TopicScore,
} from '../types'

export const TIMER_SECONDS = 45

export interface ModeInfo {
  id: ModeId
  name: string
  count: number
  blurb: string
}

export const MODES: ModeInfo[] = [
  { id: 'quick', name: 'Quick check', count: 12, blurb: 'A fast pulse check across every topic.' },
  { id: 'standard', name: 'Standard', count: 24, blurb: 'A broader sample with all question formats.' },
  { id: 'full', name: 'Full mock', count: 48, blurb: 'A long-form rehearsal across the whole bank.' },
  { id: 'drill', name: 'Topic drill', count: 12, blurb: 'Pick your focus topics and go deep.' },
  { id: 'smart', name: 'Smart practice', count: 12, blurb: 'Prioritises missed questions and your weakest topics.' },
]

export const MODE_BY_ID = Object.fromEntries(MODES.map((mode) => [mode.id, mode])) as Record<ModeId, ModeInfo>

export const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  foundation: 1,
  intermediate: 1.25,
  advanced: 1.5,
}

export const DIFFICULTY_ORDER: Difficulty[] = ['foundation', 'intermediate', 'advanced']

export interface ScoreBand {
  min: number
  label: string
  tagline: string
}

export const SCORE_BANDS: ScoreBand[] = [
  { min: 85, label: 'Sharp', tagline: 'You can explain and apply these concepts under pressure. Keep the edge with quick reviews.' },
  { min: 70, label: 'Solid', tagline: 'Good working knowledge. Polish the weakest topics before interviews.' },
  { min: 55, label: 'Developing', tagline: 'Core ideas are landing. Targeted practice will lift this score quickly.' },
  { min: 40, label: 'Foundations', tagline: 'Basics are forming. Focus on one topic at a time and revisit the explanations.' },
  { min: 0, label: 'Starting out', tagline: 'Plenty of room to grow. Start with the recommended resources and retry soon.' },
]

export function getBand(percent: number): ScoreBand {
  return SCORE_BANDS.find((band) => percent >= band.min) ?? SCORE_BANDS[SCORE_BANDS.length - 1]
}

/** Exact match only: multi-select questions require the full correct set. */
export function isAnswerCorrect(question: Question, selected: string[]): boolean {
  if (selected.length !== question.correct.length) return false
  const chosen = new Set(selected)
  return question.correct.every((id) => chosen.has(id))
}

export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}-${random}`
}

export function roundPercent(part: number, whole: number): number {
  if (whole <= 0) return 0
  return Math.round((part / whole) * 100)
}

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function weightedSample<T>(
  items: T[],
  count: number,
  weightOf: (item: T) => number,
  rng: () => number,
): T[] {
  const remaining = [...items]
  const picked: T[] = []
  while (picked.length < count && remaining.length > 0) {
    const weights = remaining.map((item) => Math.max(0, weightOf(item)))
    const total = weights.reduce((sum, weight) => sum + weight, 0)
    if (total <= 0) {
      picked.push(...shuffle(remaining, rng).slice(0, count - picked.length))
      break
    }
    let ticket = rng() * total
    let chosenIndex = remaining.length - 1
    for (let i = 0; i < remaining.length; i += 1) {
      ticket -= weights[i]
      if (ticket < 0) {
        chosenIndex = i
        break
      }
    }
    picked.push(remaining[chosenIndex])
    remaining.splice(chosenIndex, 1)
  }
  return picked
}

function recentAttempts(attempts: Attempt[], count = 5): Attempt[] {
  return [...attempts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, count)
}

function averageTopicPercents(attempts: Attempt[]): Partial<Record<TopicId, number>> {
  const totals: Partial<Record<TopicId, { sum: number; weight: number }>> = {}
  for (const attempt of attempts) {
    for (const score of attempt.topics) {
      if (score.total <= 0) continue
      const bucket = totals[score.topic] ?? { sum: 0, weight: 0 }
      bucket.sum += score.percent * score.total
      bucket.weight += score.total
      totals[score.topic] = bucket
    }
  }
  const result: Partial<Record<TopicId, number>> = {}
  for (const [topic, bucket] of Object.entries(totals)) {
    if (bucket && bucket.weight > 0) result[topic as TopicId] = bucket.sum / bucket.weight
  }
  return result
}

export function filterQuestions(questions: Question[], config: SessionConfig): Question[] {
  return questions.filter((question) => {
    const topicMatch = config.topics.length === 0 || config.topics.includes(question.topic)
    const difficultyMatch =
      config.difficulties.length === 0 || config.difficulties.includes(question.difficulty)
    return topicMatch && difficultyMatch
  })
}

/**
 * Picks questions for a session. Smart Practice uses the recent attempt history
 * to weight weak topics and previously missed questions more heavily.
 */
export function selectQuestions(
  config: SessionConfig,
  questions: Question[],
  attempts: Attempt[] = [],
  rng: () => number = Math.random,
): Question[] {
  const pool = filterQuestions(questions, config)
  if (pool.length === 0) return []
  const count = Math.min(MODE_BY_ID[config.mode].count, pool.length)

  if (config.mode === 'smart' && attempts.length > 0) {
    const recent = recentAttempts(attempts)
    const topicAverages = averageTopicPercents(recent)
    const missed = new Set<string>()
    for (const attempt of recent) {
      for (const answer of attempt.answers) {
        if (!answer.correct) missed.add(answer.questionId)
      }
    }
    const weightOf = (question: Question): number => {
      let weight = 1
      const topicAverage = topicAverages[question.topic]
      if (topicAverage !== undefined) {
        if (topicAverage < 40) weight += 5
        else if (topicAverage < 60) weight += 3
        else if (topicAverage < 80) weight += 1
      }
      if (missed.has(question.id)) weight += 4
      return weight
    }
    return weightedSample(pool, count, weightOf, rng)
  }

  return shuffle(pool, rng).slice(0, count)
}

export function createSession(
  config: SessionConfig,
  questions: Question[],
  attempts: Attempt[] = [],
  rng: () => number = Math.random,
  now: number = Date.now(),
): QuizSession | null {
  const picked = selectQuestions(config, questions, attempts, rng)
  if (picked.length === 0) return null
  return {
    id: createId('session'),
    config,
    questionIds: picked.map((question) => question.id),
    answers: {},
    flags: [],
    index: 0,
    startedAt: now,
  }
}

export function topicScoresFromAnswers(
  questions: Question[],
  answers: AnswerRecord[],
): TopicScore[] {
  const buckets = new Map<TopicId, { correct: number; total: number; weightedCorrect: number; weightedTotal: number }>()
  const byId = new Map(questions.map((question) => [question.id, question]))
  for (const answer of answers) {
    const question = byId.get(answer.questionId)
    if (!question) continue
    const bucket =
      buckets.get(question.topic) ?? { correct: 0, total: 0, weightedCorrect: 0, weightedTotal: 0 }
    const weight = DIFFICULTY_WEIGHT[question.difficulty]
    bucket.total += 1
    bucket.weightedTotal += weight
    if (answer.correct) {
      bucket.correct += 1
      bucket.weightedCorrect += weight
    }
    buckets.set(question.topic, bucket)
  }
  return TOPIC_IDS.filter((topic) => buckets.has(topic)).map((topic) => {
    const bucket = buckets.get(topic)!
    return {
      topic,
      correct: bucket.correct,
      total: bucket.total,
      percent: roundPercent(bucket.weightedCorrect, bucket.weightedTotal),
    }
  })
}

export interface CompletedAttemptInput {
  session: QuizSession
  questions: Question[]
  completedAt?: number
}

/**
 * Builds an immutable Attempt from a finished session. Answers are ordered to
 * match the session's question order and missing records count as incorrect.
 */
export function completeSession(
  session: QuizSession,
  questions: Question[],
  completedAt: number = Date.now(),
): Attempt {
  const byId = new Map(questions.map((question) => [question.id, question]))
  const ordered = session.questionIds
    .map((id) => byId.get(id))
    .filter((question): question is Question => Boolean(question))
  const answers: AnswerRecord[] = ordered.map((question) => {
    const existing = session.answers[question.id]
    return (
      existing ?? {
        questionId: question.id,
        selected: [],
        correct: false,
        flagged: session.flags.includes(question.id),
        timedOut: false,
        timeMs: 0,
      }
    )
  })
  const correct = answers.filter((answer) => answer.correct).length
  const weightedCorrect = ordered.reduce(
    (sum, question, index) =>
      sum + (answers[index]?.correct ? DIFFICULTY_WEIGHT[question.difficulty] : 0),
    0,
  )
  const weightedTotal = ordered.reduce((sum, question) => sum + DIFFICULTY_WEIGHT[question.difficulty], 0)
  const date = new Date(completedAt).toISOString()
  return {
    id: createId('attempt'),
    date,
    config: session.config,
    answers,
    total: ordered.length,
    correct,
    rawPercent: roundPercent(correct, ordered.length),
    weightedPercent: roundPercent(weightedCorrect, weightedTotal),
    durationMs: Math.max(0, completedAt - session.startedAt),
    topics: topicScoresFromAnswers(ordered, answers),
  }
}

export function getLatestAttempt(attempts: Attempt[]): Attempt | null {
  if (attempts.length === 0) return null
  return [...attempts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )[0]
}

export function getAttemptById(attempts: Attempt[], id: string): Attempt | null {
  return attempts.find((attempt) => attempt.id === id) ?? null
}

/** Average score per topic across a set of attempts, weighted by question count. */
export function getTopicHistory(attempts: Attempt[]): Partial<Record<TopicId, { percent: number; questions: number }>> {
  const totals: Partial<Record<TopicId, { sum: number; questions: number }>> = {}
  for (const attempt of attempts) {
    for (const score of attempt.topics) {
      if (score.total <= 0) continue
      const bucket = totals[score.topic] ?? { sum: 0, questions: 0 }
      bucket.sum += score.percent * score.total
      bucket.questions += score.total
      totals[score.topic] = bucket
    }
  }
  const result: Partial<Record<TopicId, { percent: number; questions: number }>> = {}
  for (const [topic, bucket] of Object.entries(totals)) {
    if (bucket && bucket.questions > 0) {
      result[topic as TopicId] = { percent: Math.round(bucket.sum / bucket.questions), questions: bucket.questions }
    }
  }
  return result
}

/** Topics under 60%, weakest first. Topics never tested are not included. */
export function getWeakTopics(attempt: Attempt, threshold = 60): TopicScore[] {
  return attempt.topics
    .filter((score) => score.total > 0 && score.percent < threshold)
    .sort((a, b) => a.percent - b.percent || TOPIC_BY_ID[a.topic].name.localeCompare(TOPIC_BY_ID[b.topic].name))
}

/** Tested topics, weakest first (used for recommended next steps). */
export function getFocusTopics(attempt: Attempt, limit = 3): TopicScore[] {
  return attempt.topics
    .filter((score) => score.total > 0)
    .sort((a, b) => a.percent - b.percent || b.total - a.total)
    .slice(0, limit)
}

export function buildWeakRetryConfig(attempt: Attempt): SessionConfig {
  const weak = getWeakTopics(attempt).map((score) => score.topic)
  const topics = weak.length > 0 ? weak : getFocusTopics(attempt, 1).map((score) => score.topic)
  return {
    mode: topics.length > 0 ? 'drill' : 'quick',
    topics,
    difficulties: [],
    timed: false,
  }
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds}s`
  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatMode(mode: ModeId): string {
  return MODE_BY_ID[mode].name
}

export function describeTopics(topics: TopicId[]): string {
  if (topics.length === 0) return 'All topics'
  if (topics.length <= 2) return topics.map((topic) => TOPIC_BY_ID[topic].shortName).join(' + ')
  return `${topics.length} topics`
}

/** Total questions matching a filter combination; used by the setup screen. */
export function countMatchingQuestions(config: SessionConfig, questions: Question[]): number {
  return filterQuestions(questions, config).length
}

export function getQuestion(id: string): Question | undefined {
  return QUESTION_BY_ID[id]
}
