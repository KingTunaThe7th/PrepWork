export type TopicId =
  | 'html'
  | 'css'
  | 'javascript'
  | 'react'
  | 'git'
  | 'accessibility'
  | 'ux'
  | 'performance'
  | 'testing'
  | 'security'
  | 'workplace'
  | 'hospitality'

export type Difficulty = 'foundation' | 'intermediate' | 'advanced'

export type QuestionType = 'single' | 'multiple' | 'boolean'

export interface QuestionOption {
  id: string
  text: string
}

export interface QuestionReference {
  label: string
  url: string
}

export interface Question {
  id: string
  topic: TopicId
  difficulty: Difficulty
  type: QuestionType
  prompt: string
  /** Optional code sample rendered in a monospace block. */
  code?: string
  codeLanguage?: string
  options: QuestionOption[]
  /** Option ids that together make a fully correct answer. */
  correct: string[]
  explanation: string
  reference?: QuestionReference
}

export type ModeId = 'quick' | 'standard' | 'full' | 'drill' | 'smart'

export interface SessionConfig {
  mode: ModeId
  /** Empty array means all topics. */
  topics: TopicId[]
  /** Empty array means all difficulties. */
  difficulties: Difficulty[]
  /** 45 seconds per question when true. */
  timed: boolean
}

export interface AnswerRecord {
  questionId: string
  selected: string[]
  correct: boolean
  flagged: boolean
  timedOut: boolean
  timeMs: number
}

export interface QuizSession {
  id: string
  config: SessionConfig
  questionIds: string[]
  answers: Record<string, AnswerRecord>
  flags: string[]
  index: number
  startedAt: number
}

export interface TopicScore {
  topic: TopicId
  correct: number
  total: number
  /** Difficulty-weighted percentage, rounded to a whole number. */
  percent: number
}

export interface Attempt {
  id: string
  date: string
  config: SessionConfig
  answers: AnswerRecord[]
  total: number
  correct: number
  rawPercent: number
  /** Difficulty-weighted percentage, rounded. */
  weightedPercent: number
  durationMs: number
  topics: TopicScore[]
}

export type Theme = 'light' | 'dark'

export type CvRoleId = 'frontend' | 'ux' | 'qa' | 'accessibility'

export type CvTemplateId = 'classic' | 'modern' | 'editorial' | 'compact'

/** Contact fields and preferences edited in CV Studio. Blank until the user provides them. */
export interface CvProfile {
  name: string
  /** Optional headline printed under the name. Comes from the uploaded CV, never the target role. */
  headline: string
  email: string
  location: string
  phone: string
  /** Used only to prioritise skill groups and experience bullets; never printed on the CV. */
  targetRole: CvRoleId
  /** Visual style for the preview, print output, and Word export. */
  template: CvTemplateId
  showDeveloping: boolean
}

export interface CvSkillGroup {
  id: string
  label: string
  items: string[]
}

export interface CvExperienceEntry {
  title: string
  company: string
  location: string
  dates: string
  bullets: string[]
}

export interface CvEducationEntry {
  qualification: string
  institution: string
  detail: string
}

export interface CvLanguageEntry {
  language: string
  level: string
}

/** Any recognised CV section without a dedicated model (projects, awards, ...). */
export interface CvExtraSection {
  id: string
  title: string
  lines: string[]
}

/**
 * A user's own CV, parsed from a file they uploaded. Nothing here is seeded by
 * the app; until a file is imported there is no CvDocument at all.
 */
export interface CvDocument {
  fileName: string
  uploadedAt: string
  name: string
  headline: string
  email: string
  phone: string
  location: string
  summary: string
  skillGroups: CvSkillGroup[]
  development: string[]
  experience: CvExperienceEntry[]
  education: CvEducationEntry[]
  languages: CvLanguageEntry[]
  extraSections: CvExtraSection[]
}

export interface Settings {
  theme: Theme
}

export interface PersistedState {
  version: 2
  attempts: Attempt[]
  activeSession: QuizSession | null
  settings: Settings
  cvProfile: CvProfile
  cvDocument: CvDocument | null
}
