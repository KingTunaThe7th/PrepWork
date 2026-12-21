import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/questions'
import { TOPIC_IDS } from '../data/topics'
import type { AnswerRecord, Attempt, Question, SessionConfig, TopicId, TopicScore } from '../types'
import {
  DIFFICULTY_WEIGHT,
  MODES,
  MODE_BY_ID,
  SCORE_BANDS,
  TIMER_SECONDS,
  buildWeakRetryConfig,
  completeSession,
  countMatchingQuestions,
  createId,
  createSession,
  describeTopics,
  filterQuestions,
  formatDate,
  formatDuration,
  formatMode,
  getAttemptById,
  getBand,
  getFocusTopics,
  getLatestAttempt,
  getQuestion,
  getTopicHistory,
  getWeakTopics,
  isAnswerCorrect,
  roundPercent,
  selectQuestions,
  shuffle,
  topicScoresFromAnswers,
} from './quiz'

function makeQuestion(overrides: Partial<Question> & { id: string }): Question {
  return {
    topic: 'css',
    difficulty: 'foundation',
    type: 'single',
    prompt: `Prompt for ${overrides.id}`,
    options: [
      { id: 'a', text: 'Option A' },
      { id: 'b', text: 'Option B' },
      { id: 'c', text: 'Option C' },
    ],
    correct: ['a'],
    explanation: 'Because.',
    ...overrides,
  }
}

/** Small deterministic PRNG (mulberry32) so selection tests are repeatable. */
function rngFrom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function baseConfig(overrides: Partial<SessionConfig> = {}): SessionConfig {
  return { mode: 'quick', topics: [], difficulties: [], timed: false, ...overrides }
}

function makeAttempt(overrides: Partial<Attempt> & { id: string }): Attempt {
  return {
    date: '2026-01-01T10:00:00.000Z',
    config: baseConfig(),
    answers: [],
    total: 2,
    correct: 1,
    rawPercent: 50,
    weightedPercent: 50,
    durationMs: 60_000,
    topics: [],
    ...overrides,
  }
}

function makeScore(topic: TopicId, percent: number, total = 2, correct = 1): TopicScore {
  return { topic, percent, total, correct }
}

describe('mode and scoring constants', () => {
  it('exposes the five session modes with their question counts', () => {
    expect(MODES.map((mode) => [mode.id, mode.count])).toEqual([
      ['quick', 12],
      ['standard', 24],
      ['full', 48],
      ['drill', 12],
      ['smart', 12],
    ])
    expect(MODE_BY_ID.drill.name).toBe('Topic drill')
    expect(TIMER_SECONDS).toBe(45)
    expect(DIFFICULTY_WEIGHT).toEqual({ foundation: 1, intermediate: 1.25, advanced: 1.5 })
  })

  it('maps percentages to score bands at the exact boundaries', () => {
    expect(getBand(100).label).toBe('Sharp')
    expect(getBand(85).label).toBe('Sharp')
    expect(getBand(84).label).toBe('Solid')
    expect(getBand(70).label).toBe('Solid')
    expect(getBand(69).label).toBe('Developing')
    expect(getBand(55).label).toBe('Developing')
    expect(getBand(54).label).toBe('Foundations')
    expect(getBand(40).label).toBe('Foundations')
    expect(getBand(39).label).toBe('Starting out')
    expect(getBand(0).label).toBe('Starting out')
    expect(SCORE_BANDS).toHaveLength(5)
  })

  it('rounds percentages and handles a zero whole', () => {
    expect(roundPercent(1, 3)).toBe(33)
    expect(roundPercent(2, 3)).toBe(67)
    expect(roundPercent(5, 0)).toBe(0)
  })
})

describe('isAnswerCorrect', () => {
  const single = makeQuestion({ id: 'q1' })
  const multi = makeQuestion({
    id: 'q2',
    type: 'multiple',
    correct: ['a', 'c'],
  })
  const boolean = makeQuestion({
    id: 'q3',
    type: 'boolean',
    options: [
      { id: 'true', text: 'True' },
      { id: 'false', text: 'False' },
    ],
    correct: ['false'],
  })

  it('accepts the exact answer for single choice and booleans', () => {
    expect(isAnswerCorrect(single, ['a'])).toBe(true)
    expect(isAnswerCorrect(single, ['b'])).toBe(false)
    expect(isAnswerCorrect(single, [])).toBe(false)
    expect(isAnswerCorrect(boolean, ['false'])).toBe(true)
    expect(isAnswerCorrect(boolean, ['true'])).toBe(false)
  })

  it('requires the complete set for multi-select, in any order, with no extras', () => {
    expect(isAnswerCorrect(multi, ['a', 'c'])).toBe(true)
    expect(isAnswerCorrect(multi, ['c', 'a'])).toBe(true)
    expect(isAnswerCorrect(multi, ['a'])).toBe(false)
    expect(isAnswerCorrect(multi, ['a', 'b', 'c'])).toBe(false)
    expect(isAnswerCorrect(multi, ['a', 'a'])).toBe(false)
    expect(isAnswerCorrect(multi, [])).toBe(false)
  })
})

describe('createId and shuffle', () => {
  it('creates prefixed, unique ids', () => {
    const a = createId('attempt')
    const b = createId('attempt')
    expect(a).toMatch(/^attempt-/)
    expect(a).not.toBe(b)
  })

  it('shuffles a copy without mutating the input', () => {
    const input = [1, 2, 3, 4, 5]
    const result = shuffle(input, rngFrom(42))
    expect(result).not.toBe(input)
    expect(result).toHaveLength(5)
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5])
    expect(input).toEqual([1, 2, 3, 4, 5])
  })

  it('is deterministic for a fixed random source', () => {
    expect(shuffle([1, 2, 3, 4, 5, 6], rngFrom(7))).toEqual(shuffle([1, 2, 3, 4, 5, 6], rngFrom(7)))
  })
})

describe('question filtering and selection', () => {
  it('returns all questions when filters are empty', () => {
    expect(countMatchingQuestions(baseConfig(), QUESTIONS)).toBe(88)
    expect(filterQuestions(QUESTIONS, baseConfig())).toHaveLength(88)
  })

  it('filters by topic and difficulty together', () => {
    const config = baseConfig({ topics: ['css'], difficulties: ['advanced'] })
    const filtered = filterQuestions(QUESTIONS, config)
    expect(filtered.length).toBeGreaterThan(0)
    expect(filtered.every((q) => q.topic === 'css' && q.difficulty === 'advanced')).toBe(true)
    expect(countMatchingQuestions(config, QUESTIONS)).toBe(filtered.length)
  })

  it('builds the requested count for quick, standard and full sessions', () => {
    for (const [mode, expected] of [
      ['quick', 12],
      ['standard', 24],
      ['full', 48],
    ] as const) {
      const picked = selectQuestions(baseConfig({ mode }), QUESTIONS, [], rngFrom(3))
      expect(picked).toHaveLength(expected)
      expect(new Set(picked.map((q) => q.id)).size).toBe(expected)
      expect(picked.every((q) => QUESTIONS.some((item) => item.id === q.id))).toBe(true)
    }
  })

  it('caps the count at the pool size and returns an empty list for an empty pool', () => {
    const securityOnly = selectQuestions(baseConfig({ mode: 'drill', topics: ['security'] }), QUESTIONS, [], rngFrom(1))
    expect(securityOnly).toHaveLength(4)
    expect(securityOnly.every((q) => q.topic === 'security')).toBe(true)

    const impossible = baseConfig({ topics: ['security'], difficulties: ['advanced'] })
    expect(selectQuestions(impossible, QUESTIONS)).toEqual([])
    expect(countMatchingQuestions(impossible, QUESTIONS)).toBe(0)
  })

  it('fills a full mock from the whole bank of 88 without duplicates', () => {
    const picked = selectQuestions(baseConfig({ mode: 'full' }), QUESTIONS, [], rngFrom(99))
    expect(picked).toHaveLength(48)
    expect(new Set(picked.map((q) => q.id)).size).toBe(48)
  })

  it('uses the same shuffled selection for smart practice when there is no history', () => {
    const config = baseConfig({ mode: 'smart' })
    const smart = selectQuestions(config, QUESTIONS, [], rngFrom(11))
    const quick = selectQuestions(baseConfig({ mode: 'quick' }), QUESTIONS, [], rngFrom(11))
    expect(smart.map((q) => q.id)).toEqual(quick.map((q) => q.id))
  })

  it('weights weak topics and previously missed questions in smart practice', () => {
    const pool = [
      ...Array.from({ length: 20 }, (_, i) => makeQuestion({ id: `css-${i}`, topic: 'css' as TopicId })),
      ...Array.from({ length: 20 }, (_, i) => makeQuestion({ id: `html-${i}`, topic: 'html' as TopicId })),
    ]
    const history: Attempt[] = [
      makeAttempt({
        id: 'attempt-1',
        date: '2026-01-02T10:00:00.000Z',
        answers: [
          { questionId: 'html-0', selected: ['b'], correct: false, flagged: false, timedOut: false, timeMs: 900 },
        ],
        topics: [makeScore('css', 10, 4, 0), makeScore('html', 90, 4, 4)],
      }),
    ]
    const config = baseConfig({ mode: 'smart' })

    const first = selectQuestions(config, pool, history, rngFrom(5))
    const second = selectQuestions(config, pool, history, rngFrom(5))
    expect(first.map((q) => q.id)).toEqual(second.map((q) => q.id))
    expect(first).toHaveLength(12)
    expect(new Set(first.map((q) => q.id)).size).toBe(12)

    // CSS is weak (avg 10%) so each CSS question weighs 6; most HTML questions
    // weigh 1 and only the missed HTML question weighs 5.
    const shareOfCss = (selection: Question[]): number =>
      selection.filter((q) => q.topic === 'css').length / selection.length
    let total = 0
    const trials = 40
    for (let seed = 1; seed <= trials; seed += 1) {
      total += shareOfCss(selectQuestions(config, pool, history, rngFrom(seed)))
    }
    const average = total / trials
    expect(average).toBeGreaterThan(0.7)
    expect(average).toBeLessThan(1)
  })

  it('still respects topic filters inside smart practice', () => {
    const pool = [
      ...Array.from({ length: 8 }, (_, i) => makeQuestion({ id: `html-${i}`, topic: 'html' as TopicId })),
      ...Array.from({ length: 16 }, (_, i) => makeQuestion({ id: `css-${i}`, topic: 'css' as TopicId })),
    ]
    const history = [makeAttempt({ id: 'a', topics: [makeScore('css', 0, 4, 0)] })]
    const picked = selectQuestions(baseConfig({ mode: 'smart', topics: ['html'] }), pool, history, rngFrom(2))
    expect(picked).toHaveLength(8)
    expect(picked.every((q) => q.topic === 'html')).toBe(true)
  })
})

describe('sessions', () => {
  it('creates an empty session from a config', () => {
    const config = baseConfig({ mode: 'drill', topics: ['git'], timed: true })
    const session = createSession(config, QUESTIONS, [], rngFrom(4), 1_700_000_000_000)
    expect(session).not.toBeNull()
    expect(session!.id).toMatch(/^session-/)
    expect(session!.questionIds).toHaveLength(5)
    expect(session!.config).toEqual(config)
    expect(session!.answers).toEqual({})
    expect(session!.flags).toEqual([])
    expect(session!.index).toBe(0)
    expect(session!.startedAt).toBe(1_700_000_000_000)
  })

  it('returns null when nothing matches the config', () => {
    const config = baseConfig({ topics: ['security'], difficulties: ['advanced'] })
    expect(createSession(config, QUESTIONS)).toBeNull()
  })
})

describe('topicScoresFromAnswers', () => {
  const questions = [
    makeQuestion({ id: 'css-foundation', topic: 'css', difficulty: 'foundation' }),
    makeQuestion({ id: 'css-advanced', topic: 'css', difficulty: 'advanced' }),
    makeQuestion({ id: 'html-intermediate', topic: 'html', difficulty: 'intermediate' }),
  ]

  it('weights correct answers by difficulty and orders topics by bank order', () => {
    const answers: AnswerRecord[] = [
      { questionId: 'css-foundation', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 100 },
      { questionId: 'css-advanced', selected: ['b'], correct: false, flagged: false, timedOut: false, timeMs: 100 },
      { questionId: 'html-intermediate', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 100 },
    ]
    const scores = topicScoresFromAnswers(questions, answers)
    expect(scores[0]).toEqual({ topic: 'html', correct: 1, total: 1, percent: 100 })
    // 1 / (1 + 1.5) = 40%
    expect(scores[1]).toEqual({ topic: 'css', correct: 1, total: 2, percent: 40 })
  })

  it('ignores answers whose question is unknown and skips untested topics', () => {
    const answers: AnswerRecord[] = [
      { questionId: 'missing', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 10 },
    ]
    expect(topicScoresFromAnswers(questions, answers)).toEqual([])
  })
})

describe('completeSession', () => {
  const questions = [
    makeQuestion({ id: 'q1', topic: 'css', difficulty: 'foundation' }),
    makeQuestion({ id: 'q2', topic: 'css', difficulty: 'intermediate' }),
    makeQuestion({ id: 'q3', topic: 'html', difficulty: 'advanced' }),
  ]

  it('builds a weighted attempt and fills unanswered questions as incorrect', () => {
    const session = {
      id: 'session-1',
      config: baseConfig({ timed: true }),
      questionIds: ['q1', 'q2', 'q3'],
      answers: {
        q1: { questionId: 'q1', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 1200 },
        q3: { questionId: 'q3', selected: ['a'], correct: true, flagged: true, timedOut: false, timeMs: 2400 },
      },
      flags: ['q2', 'q3'],
      index: 2,
      startedAt: 1_000,
    }
    const attempt = completeSession(session, questions, 6_000)
    expect(attempt.id).toMatch(/^attempt-/)
    expect(attempt.date).toBe(new Date(6_000).toISOString())
    expect(attempt.config).toEqual(session.config)
    expect(attempt.total).toBe(3)
    expect(attempt.correct).toBe(2)
    expect(attempt.rawPercent).toBe(67)
    // weighted: (1 + 1.5) / (1 + 1.25 + 1.5) = 2.5 / 3.75 = 66.67 → 67
    expect(attempt.weightedPercent).toBe(67)
    expect(attempt.durationMs).toBe(5_000)
    expect(attempt.answers.map((answer) => answer.questionId)).toEqual(['q1', 'q2', 'q3'])
    expect(attempt.answers[1]).toEqual({
      questionId: 'q2',
      selected: [],
      correct: false,
      flagged: true,
      timedOut: false,
      timeMs: 0,
    })
    expect(attempt.answers[2].flagged).toBe(true)
    expect(attempt.topics).toEqual([
      { topic: 'html', correct: 1, total: 1, percent: 100 },
      { topic: 'css', correct: 1, total: 2, percent: 44 },
    ])
  })

  it('orders answers to match the session question order and ignores unknown ids', () => {
    const session = {
      id: 'session-2',
      config: baseConfig(),
      questionIds: ['q3', 'ghost', 'q1'],
      answers: {
        q1: { questionId: 'q1', selected: ['b'], correct: false, flagged: false, timedOut: false, timeMs: 800 },
      },
      flags: [],
      index: 2,
      startedAt: 500,
    }
    const attempt = completeSession(session, questions, 1_500)
    expect(attempt.total).toBe(2)
    expect(attempt.correct).toBe(0)
    expect(attempt.answers.map((answer) => answer.questionId)).toEqual(['q3', 'q1'])
    expect(attempt.rawPercent).toBe(0)
    expect(attempt.weightedPercent).toBe(0)
    expect(attempt.durationMs).toBe(1_000)
  })

  it('keeps answers 100% weighted when every answer is correct', () => {
    const session = {
      id: 'session-3',
      config: baseConfig(),
      questionIds: ['q1', 'q2', 'q3'],
      answers: {
        q1: { questionId: 'q1', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 10 },
        q2: { questionId: 'q2', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 10 },
        q3: { questionId: 'q3', selected: ['a'], correct: true, flagged: false, timedOut: false, timeMs: 10 },
      },
      flags: [],
      index: 2,
      startedAt: 100,
    }
    const attempt = completeSession(session, questions, 50) // clock skew clamps to zero duration
    expect(attempt.correct).toBe(3)
    expect(attempt.rawPercent).toBe(100)
    expect(attempt.weightedPercent).toBe(100)
    expect(attempt.durationMs).toBe(0)
  })
})

describe('attempt lookups and history', () => {
  const older = makeAttempt({ id: 'older', date: '2026-01-01T09:00:00.000Z', weightedPercent: 40 })
  const newer = makeAttempt({ id: 'newer', date: '2026-01-03T09:00:00.000Z', weightedPercent: 80 })
  const middle = makeAttempt({ id: 'middle', date: '2026-01-02T09:00:00.000Z', weightedPercent: 60 })

  it('finds the latest attempt by date regardless of array order', () => {
    expect(getLatestAttempt([])).toBeNull()
    expect(getLatestAttempt([older, newer, middle])?.id).toBe('newer')
    expect(getAttemptById([older, newer], 'older')?.id).toBe('older')
    expect(getAttemptById([older, newer], 'missing')).toBeNull()
  })

  it('averages topic history weighted by question count', () => {
    const attempts = [
      makeAttempt({ id: 'a', topics: [makeScore('css', 50, 2, 1), makeScore('html', 100, 1, 1)] }),
      makeAttempt({ id: 'b', topics: [makeScore('css', 100, 1, 1)] }),
    ]
    const history = getTopicHistory(attempts)
    // css: (50*2 + 100*1) / 3 = 66.67 → 67
    expect(history.css).toEqual({ percent: 67, questions: 3 })
    expect(history.html).toEqual({ percent: 100, questions: 1 })
    expect(history.git).toBeUndefined()
  })

  it('lists weak topics under 60% weakest first', () => {
    const attempt = makeAttempt({
      id: 'a',
      topics: [
        makeScore('css', 59, 2, 1),
        makeScore('html', 60, 2, 1),
        makeScore('git', 20, 2, 0),
        makeScore('ux', 0, 0, 0),
        makeScore('react', 45, 3, 1),
      ],
    })
    expect(getWeakTopics(attempt).map((score) => [score.topic, score.percent])).toEqual([
      ['git', 20],
      ['react', 45],
      ['css', 59],
    ])
  })

  it('lists focus topics (tested only) weakest first with a limit', () => {
    const attempt = makeAttempt({
      id: 'a',
      topics: [
        makeScore('css', 80, 2, 2),
        makeScore('html', 30, 2, 1),
        makeScore('ux', 0, 0, 0),
        makeScore('git', 55, 1, 0),
      ],
    })
    expect(getFocusTopics(attempt, 2)).toEqual([
      { topic: 'html', percent: 30, total: 2, correct: 1 },
      { topic: 'git', percent: 55, total: 1, correct: 0 },
    ])
    expect(getFocusTopics(attempt, 5).map((score) => score.topic)).toEqual(['html', 'git', 'css'])
  })

  it('builds a weak-topic retry config, falling back to the focus topic or a quick check', () => {
    const withWeak = makeAttempt({
      id: 'a',
      config: baseConfig({ timed: true }),
      topics: [makeScore('git', 20, 2, 0), makeScore('css', 50, 2, 1), makeScore('html', 80, 2, 2)],
    })
    expect(buildWeakRetryConfig(withWeak)).toEqual({
      mode: 'drill',
      topics: ['git', 'css'],
      difficulties: [],
      timed: false,
    })

    const noWeak = makeAttempt({
      id: 'b',
      topics: [makeScore('html', 80, 2, 2), makeScore('css', 70, 2, 2)],
    })
    expect(buildWeakRetryConfig(noWeak)).toEqual({
      mode: 'drill',
      topics: ['css'],
      difficulties: [],
      timed: false,
    })

    const empty = makeAttempt({ id: 'c', topics: [] })
    expect(buildWeakRetryConfig(empty)).toEqual({
      mode: 'quick',
      topics: [],
      difficulties: [],
      timed: false,
    })
  })
})

describe('formatting and lookups', () => {
  it('formats durations', () => {
    expect(formatDuration(0)).toBe('0s')
    expect(formatDuration(-500)).toBe('0s')
    expect(formatDuration(44_600)).toBe('45s')
    expect(formatDuration(60_000)).toBe('1m 00s')
    expect(formatDuration(65_000)).toBe('1m 05s')
    expect(formatDuration(3_600_000)).toBe('60m 00s')
  })

  it('formats dates and handles invalid input', () => {
    expect(formatDate('2026-01-15T10:30:00.000Z')).toMatch(/15 Jan 2026/)
    expect(formatDate('not a date')).toBe('Unknown date')
  })

  it('formats mode names and topic descriptions', () => {
    expect(formatMode('full')).toBe('Full mock')
    expect(describeTopics([])).toBe('All topics')
    expect(describeTopics(['html'])).toBe('HTML')
    expect(describeTopics(['html', 'react'])).toBe('HTML + React')
    expect(describeTopics(['html', 'css', 'git'])).toBe('3 topics')
  })

  it('looks up questions by id', () => {
    const question = getQuestion(QUESTIONS[0].id)
    expect(question).toBe(QUESTIONS[0])
    expect(getQuestion('nope')).toBeUndefined()
  })

  it('covers every topic in the topic id list', () => {
    for (const topic of TOPIC_IDS) {
      expect(QUESTIONS.some((question) => question.topic === topic)).toBe(true)
    }
  })
})
