import { DEFAULT_CV_TEMPLATE, CV_TEMPLATE_IDS } from '../data/cvTemplates'
import { QUESTION_BY_ID } from '../data/questions'
import { TOPIC_IDS } from '../data/topics'
import type {
  AnswerRecord,
  Attempt,
  CvDocument,
  CvEducationEntry,
  CvExperienceEntry,
  CvExtraSection,
  CvLanguageEntry,
  CvProfile,
  CvRoleId,
  CvSkillGroup,
  CvTemplateId,
  Difficulty,
  ModeId,
  PersistedState,
  QuizSession,
  SessionConfig,
  Theme,
  TopicId,
  TopicScore,
} from '../types'

export const STORAGE_KEY = 'prepwork:v1'
export const STORAGE_VERSION = 2
export const MAX_ATTEMPTS = 50

const MODE_IDS: ModeId[] = ['quick', 'standard', 'full', 'drill', 'smart']
const DIFFICULTIES: Difficulty[] = ['foundation', 'intermediate', 'advanced']
const CV_ROLES: CvRoleId[] = ['frontend', 'ux', 'qa', 'accessibility']

/** Nothing personal is pre-filled: contact fields start blank until a CV is uploaded. */
export const DEFAULT_CV_PROFILE: CvProfile = {
  name: '',
  headline: '',
  email: '',
  location: '',
  phone: '',
  targetRole: 'frontend',
  template: DEFAULT_CV_TEMPLATE,
  showDeveloping: false,
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function prefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )
}

export function createDefaultState(theme: Theme = 'light'): PersistedState {
  return {
    version: STORAGE_VERSION,
    attempts: [],
    activeSession: null,
    settings: { theme },
    cvProfile: { ...DEFAULT_CV_PROFILE },
    cvDocument: null,
  }
}

function getStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function sanitizeConfig(raw: unknown): SessionConfig {
  const value = isRecord(raw) ? raw : {}
  const mode = MODE_IDS.includes(value.mode as ModeId) ? (value.mode as ModeId) : 'quick'
  const topics = Array.isArray(value.topics)
    ? value.topics.filter((topic): topic is TopicId => TOPIC_IDS.includes(topic as TopicId))
    : []
  const difficulties = Array.isArray(value.difficulties)
    ? value.difficulties.filter((difficulty): difficulty is Difficulty =>
        DIFFICULTIES.includes(difficulty as Difficulty),
      )
    : []
  return { mode, topics, difficulties, timed: value.timed === true }
}

function sanitizeAnswer(raw: unknown): AnswerRecord | null {
  if (!isRecord(raw) || typeof raw.questionId !== 'string') return null
  if (!QUESTION_BY_ID[raw.questionId]) return null
  return {
    questionId: raw.questionId,
    selected: Array.isArray(raw.selected)
      ? raw.selected.filter((id): id is string => typeof id === 'string')
      : [],
    correct: raw.correct === true,
    flagged: raw.flagged === true,
    timedOut: raw.timedOut === true,
    timeMs: typeof raw.timeMs === 'number' && Number.isFinite(raw.timeMs) ? Math.max(0, raw.timeMs) : 0,
  }
}

function sanitizeTopicScore(raw: unknown): TopicScore | null {
  if (!isRecord(raw) || !TOPIC_IDS.includes(raw.topic as TopicId)) return null
  const total = typeof raw.total === 'number' ? raw.total : 0
  const correct = typeof raw.correct === 'number' ? raw.correct : 0
  const percent =
    typeof raw.percent === 'number' && Number.isFinite(raw.percent)
      ? Math.max(0, Math.min(100, raw.percent))
      : 0
  if (total <= 0) return null
  return { topic: raw.topic as TopicId, correct: Math.max(0, correct), total, percent }
}

function sanitizeAttempt(raw: unknown): Attempt | null {
  if (!isRecord(raw)) return null
  if (typeof raw.id !== 'string' || typeof raw.date !== 'string') return null
  if (Number.isNaN(new Date(raw.date).getTime())) return null
  if (!Array.isArray(raw.answers)) return null
  const answers = raw.answers
    .map(sanitizeAnswer)
    .filter((answer): answer is AnswerRecord => answer !== null)
  if (answers.length === 0) return null
  const total = typeof raw.total === 'number' ? raw.total : answers.length
  const correct =
    typeof raw.correct === 'number' ? raw.correct : answers.filter((answer) => answer.correct).length
  const percent = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value)
      ? Math.max(0, Math.min(100, Math.round(value)))
      : fallback
  const fallbackPercent = total > 0 ? Math.round((correct / total) * 100) : 0
  const topics = Array.isArray(raw.topics)
    ? raw.topics.map(sanitizeTopicScore).filter((score): score is TopicScore => score !== null)
    : []
  return {
    id: raw.id,
    date: new Date(raw.date).toISOString(),
    config: sanitizeConfig(raw.config),
    answers,
    total,
    correct,
    rawPercent: percent(raw.rawPercent, fallbackPercent),
    weightedPercent: percent(raw.weightedPercent, fallbackPercent),
    durationMs:
      typeof raw.durationMs === 'number' && Number.isFinite(raw.durationMs)
        ? Math.max(0, raw.durationMs)
        : 0,
    topics,
  }
}

function sanitizeSession(raw: unknown): QuizSession | null {
  if (!isRecord(raw) || typeof raw.id !== 'string') return null
  if (!Array.isArray(raw.questionIds)) return null
  const questionIds = raw.questionIds.filter(
    (id): id is string => typeof id === 'string' && Boolean(QUESTION_BY_ID[id]),
  )
  if (questionIds.length === 0) return null
  const answers: Record<string, AnswerRecord> = {}
  if (isRecord(raw.answers)) {
    for (const [questionId, value] of Object.entries(raw.answers)) {
      if (!questionIds.includes(questionId)) continue
      const answer = sanitizeAnswer(value)
      if (answer) answers[questionId] = answer
    }
  }
  const flags = Array.isArray(raw.flags)
    ? raw.flags.filter((id): id is string => typeof id === 'string' && questionIds.includes(id))
    : []
  const indexValue = typeof raw.index === 'number' ? Math.floor(raw.index) : 0
  return {
    id: raw.id,
    config: sanitizeConfig(raw.config),
    questionIds,
    answers,
    flags: [...new Set(flags)],
    index: Math.min(Math.max(0, indexValue), questionIds.length - 1),
    startedAt:
      typeof raw.startedAt === 'number' && Number.isFinite(raw.startedAt) ? raw.startedAt : Date.now(),
  }
}

function sanitizeProfile(raw: unknown): CvProfile {
  const value = isRecord(raw) ? raw : {}
  const text = (key: keyof CvProfile, fallback: string): string => {
    const field = value[key]
    return typeof field === 'string' ? field : fallback
  }
  return {
    name: text('name', DEFAULT_CV_PROFILE.name),
    headline: text('headline', DEFAULT_CV_PROFILE.headline),
    email: text('email', DEFAULT_CV_PROFILE.email),
    location: text('location', DEFAULT_CV_PROFILE.location),
    phone: text('phone', DEFAULT_CV_PROFILE.phone),
    targetRole: CV_ROLES.includes(value.targetRole as CvRoleId)
      ? (value.targetRole as CvRoleId)
      : DEFAULT_CV_PROFILE.targetRole,
    template: CV_TEMPLATE_IDS.includes(value.template as CvTemplateId)
      ? (value.template as CvTemplateId)
      : DEFAULT_CV_PROFILE.template,
    showDeveloping: value.showDeveloping === true,
  }
}

function safeText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, maxLength) : ''
}

function safeTextArray(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  for (const item of value) {
    const text = safeText(item, maxLength)
    if (text) out.push(text)
    if (out.length >= maxItems) break
  }
  return out
}

function sanitizeDocument(raw: unknown): CvDocument | null {
  if (!isRecord(raw)) return null
  const fileName = safeText(raw.fileName, 160)
  if (!fileName) return null
  const uploadedAt =
    typeof raw.uploadedAt === 'string' && !Number.isNaN(new Date(raw.uploadedAt).getTime())
      ? new Date(raw.uploadedAt).toISOString()
      : new Date().toISOString()

  const skillGroups = (
    Array.isArray(raw.skillGroups)
      ? raw.skillGroups.map((entry, index): CvSkillGroup | null => {
          if (!isRecord(entry)) return null
          const items = safeTextArray(entry.items, 40, 120)
          if (items.length === 0) return null
          return {
            id: safeText(entry.id, 60) || `group-${index + 1}`,
            label: safeText(entry.label, 60) || 'Skills',
            items,
          }
        })
      : []
  ).filter((group): group is CvSkillGroup => group !== null)

  const experience = (
    Array.isArray(raw.experience)
      ? raw.experience.map((entry): CvExperienceEntry | null => {
          if (!isRecord(entry)) return null
          const title = safeText(entry.title, 140)
          const bullets = safeTextArray(entry.bullets, 20, 400)
          if (!title && bullets.length === 0) return null
          return {
            title: title || 'Experience',
            company: safeText(entry.company, 100),
            location: safeText(entry.location, 100),
            dates: safeText(entry.dates, 60),
            bullets,
          }
        })
      : []
  ).filter((entry): entry is CvExperienceEntry => entry !== null)

  const education = (
    Array.isArray(raw.education)
      ? raw.education.map((entry): CvEducationEntry | null => {
          if (!isRecord(entry)) return null
          const qualification = safeText(entry.qualification, 160)
          if (!qualification) return null
          return {
            qualification,
            institution: safeText(entry.institution, 160),
            detail: safeText(entry.detail, 160),
          }
        })
      : []
  ).filter((entry): entry is CvEducationEntry => entry !== null)

  const languages = (
    Array.isArray(raw.languages)
      ? raw.languages.map((entry): CvLanguageEntry | null => {
          if (!isRecord(entry)) return null
          const language = safeText(entry.language, 60)
          if (!language) return null
          return { language, level: safeText(entry.level, 40) }
        })
      : []
  ).filter((entry): entry is CvLanguageEntry => entry !== null)

  const extraSections = (
    Array.isArray(raw.extraSections)
      ? raw.extraSections.map((entry, index): CvExtraSection | null => {
          if (!isRecord(entry)) return null
          const lines = safeTextArray(entry.lines, 30, 400)
          if (lines.length === 0) return null
          return {
            id: safeText(entry.id, 60) || `section-${index + 1}`,
            title: safeText(entry.title, 60) || 'Additional',
            lines,
          }
        })
      : []
  ).filter((entry): entry is CvExtraSection => entry !== null)

  return {
    fileName,
    uploadedAt,
    name: safeText(raw.name, 100),
    headline: safeText(raw.headline, 140),
    email: safeText(raw.email, 120),
    phone: safeText(raw.phone, 40),
    location: safeText(raw.location, 100),
    summary: safeText(raw.summary, 2500),
    skillGroups,
    development: safeTextArray(raw.development, 12, 240),
    experience,
    education,
    languages,
    extraSections,
  }
}

/** Reads saved state defensively; any corrupt or unknown data falls back to defaults. */
export function loadState(storage?: StorageLike): PersistedState {
  const fallbackTheme: Theme = prefersDark() ? 'dark' : 'light'
  const defaults = createDefaultState(fallbackTheme)
  const target = getStorage(storage)
  if (!target) return defaults
  try {
    const rawText = target.getItem(STORAGE_KEY)
    if (!rawText) return defaults
    const raw: unknown = JSON.parse(rawText)
    if (!isRecord(raw) || (raw.version !== 1 && raw.version !== 2)) return defaults
    // Version 1 could contain an old pre-filled CV profile from an earlier app
    // version. Keep quiz history, settings and any session, but drop CV data.
    const isLegacy = raw.version === 1
    const attempts = Array.isArray(raw.attempts)
      ? raw.attempts
          .map(sanitizeAttempt)
          .filter((attempt): attempt is Attempt => attempt !== null)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, MAX_ATTEMPTS)
      : []
    const settings = isRecord(raw.settings) ? raw.settings : {}
    const theme: Theme = settings.theme === 'dark' || settings.theme === 'light' ? settings.theme : fallbackTheme
    return {
      version: STORAGE_VERSION,
      attempts,
      activeSession: sanitizeSession(raw.activeSession),
      settings: { theme },
      cvProfile: isLegacy ? { ...DEFAULT_CV_PROFILE } : sanitizeProfile(raw.cvProfile),
      cvDocument: isLegacy ? null : sanitizeDocument(raw.cvDocument),
    }
  } catch {
    return defaults
  }
}

function sortAttempts(attempts: Attempt[]): Attempt[] {
  return [...attempts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, MAX_ATTEMPTS)
}

export function saveState(state: PersistedState, storage?: StorageLike): void {
  const target = getStorage(storage)
  if (!target) return
  try {
    const toWrite: PersistedState = { ...state, attempts: sortAttempts(state.attempts) }
    target.setItem(STORAGE_KEY, JSON.stringify(toWrite))
  } catch {
    // Storage can be unavailable or full (private browsing); the app still works in memory.
  }
}

export function addAttemptToState(state: PersistedState, attempt: Attempt): PersistedState {
  return {
    ...state,
    attempts: sortAttempts([attempt, ...state.attempts]),
    activeSession: null,
  }
}
