import { describe, expect, it, vi } from 'vitest'
import { QUESTIONS, QUESTION_BY_ID } from '../data/questions'
import type { Attempt, CvDocument, PersistedState, QuizSession } from '../types'
import {
  DEFAULT_CV_PROFILE,
  MAX_ATTEMPTS,
  STORAGE_KEY,
  STORAGE_VERSION,
  addAttemptToState,
  createDefaultState,
  loadState,
  saveState,
} from './storage'

type MemoryStorage = Pick<Storage, 'getItem' | 'setItem'> & {
  data: Map<string, string>
  writes: string[]
}

function memoryStorage(): MemoryStorage {
  const data = new Map<string, string>()
  const writes: string[] = []
  return {
    data,
    writes,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      writes.push(key)
      data.set(key, value)
    },
  }
}

function makeAttempt(id: string, date: string): Attempt {
  return {
    id,
    date,
    config: { mode: 'quick', topics: [], difficulties: [], timed: false },
    answers: [
      {
        questionId: QUESTIONS[0].id,
        selected: ['a'],
        correct: true,
        flagged: false,
        timedOut: false,
        timeMs: 1200,
      },
    ],
    total: 1,
    correct: 1,
    rawPercent: 100,
    weightedPercent: 100,
    durationMs: 5000,
    topics: [{ topic: 'html', correct: 1, total: 1, percent: 100 }],
  }
}

function makeDocument(overrides: Partial<CvDocument> = {}): CvDocument {
  return {
    fileName: 'alex-rivera-cv.docx',
    uploadedAt: '2026-03-01T09:00:00.000Z',
    name: 'Alex Rivera',
    headline: 'Front-End Developer | UI/UX Focus',
    email: 'alex.rivera@example.com',
    phone: '+1 555 010 0198',
    location: 'Example City, Exampleland',
    summary: 'Front-end developer who builds accessible interfaces.',
    skillGroups: [{ id: 'frontend', label: 'Front-end', items: ['HTML5', 'CSS3', 'React'] }],
    development: ['Responsive Web Design Certificate — freeCodeCamp, 2023'],
    experience: [
      {
        title: 'Web Developer',
        company: 'Northwind Studio',
        location: 'Example City',
        dates: 'Jan 2024 – Present',
        bullets: ['Built responsive pages.'],
      },
    ],
    education: [
      { qualification: 'BSc Computer Science', institution: 'Example University', detail: '2022' },
    ],
    languages: [{ language: 'English', level: 'Fluent' }],
    extraSections: [{ id: 'projects', title: 'Projects', lines: ['Portfolio Website'] }],
    ...overrides,
  }
}

describe('defaults', () => {
  it('starts with a light theme, no attempts, no session, no CV and a blank profile', () => {
    const state = createDefaultState()
    expect(state).toEqual({
      version: STORAGE_VERSION,
      attempts: [],
      activeSession: null,
      settings: { theme: 'light' },
      cvProfile: DEFAULT_CV_PROFILE,
      cvDocument: null,
    })
    expect(STORAGE_VERSION).toBe(2)
    expect(createDefaultState('dark').settings.theme).toBe('dark')
    expect(DEFAULT_CV_PROFILE).toEqual({
      name: '',
      headline: '',
      email: '',
      location: '',
      phone: '',
      targetRole: 'frontend',
      template: 'classic',
      showDeveloping: false,
    })
  })
})

describe('saveState and loadState', () => {
  it('round-trips a full state with an uploaded CV and sorts attempts newest first', () => {
    const storage = memoryStorage()
    const older = makeAttempt('a1', '2026-01-01T10:00:00.000Z')
    const newer = makeAttempt('a2', '2026-02-01T10:00:00.000Z')
    const session: QuizSession = {
      id: 'session-1',
      config: { mode: 'drill', topics: ['git'], difficulties: ['foundation'], timed: true },
      questionIds: ['git-1'],
      answers: {},
      flags: [],
      index: 0,
      startedAt: 1234,
    }
    const state: PersistedState = {
      version: 2,
      attempts: [older, newer],
      activeSession: session,
      settings: { theme: 'dark' },
      cvProfile: {
        ...DEFAULT_CV_PROFILE,
        name: 'Alex Rivera',
        headline: 'Front-End Developer',
        email: 'alex.rivera@example.com',
        phone: '+1 555 010 0198',
        targetRole: 'qa',
        template: 'modern',
        showDeveloping: true,
      },
      cvDocument: makeDocument(),
    }

    saveState(state, storage)
    expect(storage.writes).toEqual([STORAGE_KEY])

    const storedRaw = JSON.parse(storage.data.get(STORAGE_KEY)!)
    expect(storedRaw.version).toBe(2)
    expect(storedRaw.attempts.map((attempt: Attempt) => attempt.id)).toEqual(['a2', 'a1'])

    const loaded = loadState(storage)
    expect(loaded.attempts.map((attempt) => attempt.id)).toEqual(['a2', 'a1'])
    expect(loaded.activeSession).toEqual(session)
    expect(loaded.settings.theme).toBe('dark')
    expect(loaded.cvProfile).toEqual(state.cvProfile)
    expect(loaded.cvDocument).toEqual(state.cvDocument)
  })

  it('keeps only the newest MAX_ATTEMPTS attempts when saving and loading', () => {
    const storage = memoryStorage()
    const base = Date.parse('2026-01-01T00:00:00.000Z')
    const attempts = Array.from({ length: MAX_ATTEMPTS + 5 }, (_, index) =>
      makeAttempt(`a${index}`, new Date(base + index * 60_000).toISOString()),
    )
    saveState({ ...createDefaultState(), attempts }, storage)
    const loaded = loadState(storage)
    expect(loaded.attempts).toHaveLength(MAX_ATTEMPTS)
    expect(loaded.attempts[0].id).toBe(`a${MAX_ATTEMPTS + 4}`)
    expect(loaded.attempts.some((attempt) => attempt.id === 'a0')).toBe(false)
  })

  it('returns defaults when storage is empty', () => {
    const storage = memoryStorage()
    expect(loadState(storage)).toEqual(createDefaultState('light'))
  })

  it('returns defaults for malformed JSON, unknown versions, or non-object payloads', () => {
    for (const raw of [
      '{broken',
      'null',
      '[]',
      '"text"',
      JSON.stringify({ version: 3, attempts: [] }),
      JSON.stringify({ version: 0, attempts: [] }),
      JSON.stringify({ attempts: [] }),
    ]) {
      const storage = memoryStorage()
      storage.data.set(STORAGE_KEY, raw)
      expect(loadState(storage)).toEqual(createDefaultState('light'))
    }
  })

  it('migrates legacy version 1 data by keeping quiz history but dropping all CV data', () => {
    const storage = memoryStorage()
    const attempt = makeAttempt('legacy', '2026-01-05T10:00:00.000Z')
    storage.data.set(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        attempts: [attempt],
        activeSession: null,
        settings: { theme: 'dark' },
        cvProfile: {
          name: 'Legacy Name',
          email: 'legacy@example.com',
          location: 'Legacy City',
          phone: '+1 555 010 0000',
          targetRole: 'qa',
          showDeveloping: true,
        },
      }),
    )
    const loaded = loadState(storage)
    expect(loaded.version).toBe(2)
    expect(loaded.attempts.map((item) => item.id)).toEqual(['legacy'])
    expect(loaded.settings.theme).toBe('dark')
    expect(loaded.cvProfile).toEqual(DEFAULT_CV_PROFILE)
    expect(loaded.cvDocument).toBeNull()
  })

  it('sanitizes corrupt attempts, answers, topics, profile fields and malformed documents', () => {
    const storage = memoryStorage()
    const valid = makeAttempt('good', '2026-01-05T10:00:00.000Z')
    storage.data.set(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        attempts: [
          valid,
          { id: 'no-date' },
          { ...valid, id: 'bad-date', date: 'not-a-date' },
          { ...valid, id: 'no-answers', answers: 'nope' },
          {
            ...valid,
            id: 'partial',
            date: '2026-01-06T10:00:00.000Z',
            answers: [
              { questionId: 'not-a-real-question', selected: ['a'], correct: true },
              { questionId: QUESTIONS[0].id, selected: ['a', 7], correct: true, flagged: 'yes' },
              'garbage',
            ],
            total: -5,
            correct: 99,
            rawPercent: 250,
            weightedPercent: 'high',
            durationMs: -100,
            topics: [
              { topic: 'html', correct: 1, total: 2, percent: 140 },
              { topic: 'nonsense' },
              { topic: 'css', total: 0 },
            ],
          },
        ],
        settings: { theme: 'neon' },
        cvProfile: {
          name: 42,
          headline: null,
          email: 'alex@example.com',
          location: 'Example City',
          phone: null,
          targetRole: 'astronaut',
          template: 'neon',
          showDeveloping: 'yes',
        },
        cvDocument: { fileName: 'missing-fields.docx' },
      }),
    )
    const loaded = loadState(storage)
    expect(loaded.attempts.map((attempt) => attempt.id)).toEqual(['partial', 'good'])
    const partial = loaded.attempts[0]
    expect(partial.answers).toEqual([
      {
        questionId: QUESTIONS[0].id,
        selected: ['a'],
        correct: true,
        flagged: false,
        timedOut: false,
        timeMs: 0,
      },
    ])
    expect(partial.rawPercent).toBeLessThanOrEqual(100)
    expect(partial.weightedPercent).toBeLessThanOrEqual(100)
    expect(partial.durationMs).toBe(0)
    expect(partial.topics).toEqual([{ topic: 'html', correct: 1, total: 2, percent: 100 }])
    // Theme falls back to the system preference helper result (light in jsdom).
    expect(loaded.settings.theme).toBe('light')
    expect(loaded.cvProfile).toEqual({
      name: DEFAULT_CV_PROFILE.name,
      headline: DEFAULT_CV_PROFILE.headline,
      email: 'alex@example.com',
      location: 'Example City',
      phone: DEFAULT_CV_PROFILE.phone,
      targetRole: 'frontend',
      template: 'classic',
      showDeveloping: false,
    })
    // A document with just a filename is still a valid, if sparse, upload.
    expect(loaded.cvDocument).not.toBeNull()
    expect(loaded.cvDocument!.fileName).toBe('missing-fields.docx')
    expect(loaded.cvDocument!.name).toBe('')
  })

  it('sanitizes document arrays and requires a filename', () => {
    const storage = memoryStorage()
    storage.data.set(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        cvDocument: {
          fileName: '  alex-cv.docx ',
          uploadedAt: 'not-a-date',
          name: 42,
          email: ' alex@example.com ',
          summary: 'x'.repeat(3000),
          skillGroups: [
            { id: 'ok', label: 'Front-end', items: ['HTML', 7, 'CSS', '  '] },
            { label: 'Empty', items: [] },
            'garbage',
          ],
          experience: [
            { title: 'Web Developer', company: 'Example Co', bullets: ['Built pages', null, ''] },
            { title: '', bullets: [] },
          ],
          education: [
            { qualification: 'BSc CS', institution: 'Example University', detail: '2022' },
            { qualification: '' },
          ],
          languages: [{ language: 'English', level: 'Fluent' }, { level: 'ignored' }],
          extraSections: [
            { title: 'Projects', lines: ['One', 2] },
            { title: 'Empty', lines: [] },
          ],
          development: ['Cert', 5],
        },
      }),
    )
    const document = loadState(storage).cvDocument!
    expect(document.fileName).toBe('alex-cv.docx')
    expect(Number.isNaN(new Date(document.uploadedAt).getTime())).toBe(false)
    expect(document.name).toBe('')
    expect(document.email).toBe('alex@example.com')
    expect(document.summary).toHaveLength(2500)
    expect(document.skillGroups).toEqual([{ id: 'ok', label: 'Front-end', items: ['HTML', 'CSS'] }])
    expect(document.experience).toEqual([
      { title: 'Web Developer', company: 'Example Co', location: '', dates: '', bullets: ['Built pages'] },
    ])
    expect(document.education).toEqual([
      { qualification: 'BSc CS', institution: 'Example University', detail: '2022' },
    ])
    expect(document.languages).toEqual([{ language: 'English', level: 'Fluent' }])
    expect(document.extraSections).toEqual([{ id: 'section-1', title: 'Projects', lines: ['One'] }])
    expect(document.development).toEqual(['Cert'])

    storage.data.set(STORAGE_KEY, JSON.stringify({ version: 2, cvDocument: { name: 'No file' } }))
    expect(loadState(storage).cvDocument).toBeNull()
  })

  it('drops invalid active sessions and clamps valid ones', () => {
    const storage = memoryStorage()
    const validQuestionId = QUESTIONS[1].id
    storage.data.set(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        attempts: [],
        activeSession: {
          id: 'session-x',
          config: { mode: 'weird', topics: ['html', 'bogus'], difficulties: ['advanced', 'extreme'], timed: 'yes' },
          questionIds: [validQuestionId, 'ghost', 9],
          answers: {
            [validQuestionId]: { questionId: validQuestionId, selected: [7, 'a'], correct: true, flagged: true, timedOut: 'no', timeMs: -5 },
            ghost: { questionId: 'ghost', selected: ['a'], correct: true },
          },
          flags: [validQuestionId, validQuestionId, 'ghost'],
          index: 99,
          startedAt: 'yesterday',
        },
        settings: {},
        cvProfile: {},
      }),
    )
    const loaded = loadState(storage)
    const session = loaded.activeSession!
    expect(session).not.toBeNull()
    expect(session.id).toBe('session-x')
    expect(session.config).toEqual({ mode: 'quick', topics: ['html'], difficulties: ['advanced'], timed: false })
    expect(session.questionIds).toEqual([validQuestionId])
    expect(session.answers).toEqual({
      [validQuestionId]: {
        questionId: validQuestionId,
        selected: ['a'],
        correct: true,
        flagged: true,
        timedOut: false,
        timeMs: 0,
      },
    })
    expect(session.flags).toEqual([validQuestionId])
    expect(session.index).toBe(0)
    expect(Number.isFinite(session.startedAt)).toBe(true)

    storage.data.set(
      STORAGE_KEY,
      JSON.stringify({ version: 2, activeSession: { id: 's', questionIds: ['ghost'], config: {} } }),
    )
    expect(loadState(storage).activeSession).toBeNull()
  })

  it('never throws when storage access fails', () => {
    const broken: Pick<Storage, 'getItem' | 'setItem'> = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('quota')
      },
    }
    expect(loadState(broken)).toEqual(createDefaultState('light'))
    expect(() => saveState(createDefaultState(), broken)).not.toThrow()
  })

  it('uses dark defaults when the system prefers dark and no theme is saved', () => {
    const original = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
    try {
      const storage = memoryStorage()
      expect(loadState(storage).settings.theme).toBe('dark')
      storage.data.set(STORAGE_KEY, JSON.stringify({ version: 2, settings: {} }))
      expect(loadState(storage).settings.theme).toBe('dark')
      storage.data.set(STORAGE_KEY, JSON.stringify({ version: 2, settings: { theme: 'light' } }))
      expect(loadState(storage).settings.theme).toBe('light')
    } finally {
      window.matchMedia = original
    }
  })
})

describe('addAttemptToState', () => {
  it('adds an attempt, clears the active session, sorts newest first and keeps the cap', () => {
    const base = Date.parse('2026-01-01T00:00:00.000Z')
    const existing = Array.from({ length: MAX_ATTEMPTS }, (_, index) =>
      makeAttempt(`old-${index}`, new Date(base + index * 60_000).toISOString()),
    )
    const session: QuizSession = {
      id: 's1',
      config: { mode: 'quick', topics: [], difficulties: [], timed: false },
      questionIds: [QUESTIONS[0].id],
      answers: {},
      flags: [],
      index: 0,
      startedAt: 0,
    }
    const newAttempt = makeAttempt('fresh', new Date(base + 999 * 60_000).toISOString())
    const state: PersistedState = {
      ...createDefaultState('dark'),
      attempts: existing,
      activeSession: session,
      cvDocument: makeDocument(),
    }

    const next = addAttemptToState(state, newAttempt)
    expect(next.activeSession).toBeNull()
    expect(next.attempts).toHaveLength(MAX_ATTEMPTS)
    expect(next.attempts[0].id).toBe('fresh')
    expect(next.attempts.some((attempt) => attempt.id === 'old-0')).toBe(false)
    expect(next.settings.theme).toBe('dark')
    expect(next.cvDocument).toBe(state.cvDocument)
    // Original state is untouched.
    expect(state.attempts).toHaveLength(MAX_ATTEMPTS)
    expect(state.activeSession).toBe(session)
  })
})

describe('question bank sanity for storage sanitization', () => {
  it('uses unique ids across all 88 questions', () => {
    expect(QUESTIONS).toHaveLength(88)
    expect(Object.keys(QUESTION_BY_ID)).toHaveLength(88)
  })
})
