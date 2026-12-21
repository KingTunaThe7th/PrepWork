import type { TopicId } from '../types'

export interface Topic {
  id: TopicId
  name: string
  shortName: string
  blurb: string
  /** Strength phrase used when tailoring the CV summary. */
  strength: string
  /** Activity phrase used in the "Currently strengthening" line. */
  developing: string
}

export const TOPICS: Topic[] = [
  {
    id: 'html',
    name: 'HTML & semantics',
    shortName: 'HTML',
    blurb: 'Semantic structure, forms, media, and document metadata.',
    strength: 'semantic HTML',
    developing: 'advanced semantic HTML and form patterns',
  },
  {
    id: 'css',
    name: 'CSS & layout',
    shortName: 'CSS',
    blurb: 'Cascade, specificity, Flexbox, Grid, responsive units, and modern selectors.',
    strength: 'CSS layout',
    developing: 'advanced CSS layout and architecture',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortName: 'JS',
    blurb: 'Types, scope, closures, async, events, and the DOM.',
    strength: 'JavaScript fundamentals',
    developing: 'asynchronous JavaScript and browser APIs',
  },
  {
    id: 'react',
    name: 'React & tooling',
    shortName: 'React',
    blurb: 'Components, state, effects, keys, and the build toolchain.',
    strength: 'React component design',
    developing: 'React state modelling and rendering performance',
  },
  {
    id: 'git',
    name: 'Git & workflow',
    shortName: 'Git',
    blurb: 'Commits, branches, remotes, and safe collaboration.',
    strength: 'Git workflows',
    developing: 'collaborative Git workflows',
  },
  {
    id: 'accessibility',
    name: 'Accessibility',
    shortName: 'A11y',
    blurb: 'WCAG, semantics, keyboard access, ARIA, and inclusive interaction.',
    strength: 'accessible interface design',
    developing: 'WCAG 2.2 auditing and assistive-technology testing',
  },
  {
    id: 'ux',
    name: 'UI/UX design',
    shortName: 'UI/UX',
    blurb: 'Heuristics, research, wireframes, design systems, and ethical patterns.',
    strength: 'UI/UX fundamentals',
    developing: 'UX research and interaction design',
  },
  {
    id: 'performance',
    name: 'Web performance',
    shortName: 'Perf',
    blurb: 'Core Web Vitals, images, loading strategy, and render costs.',
    strength: 'web performance',
    developing: 'Core Web Vitals optimisation',
  },
  {
    id: 'testing',
    name: 'Testing & QA',
    shortName: 'QA',
    blurb: 'Unit, integration, end-to-end tests, and bug reporting.',
    strength: 'testing and QA',
    developing: 'automated testing with Vitest and Playwright',
  },
  {
    id: 'security',
    name: 'Web security',
    shortName: 'Security',
    blurb: 'XSS, CSRF, HTTPS, and safe handling of user data.',
    strength: 'web security basics',
    developing: 'web security fundamentals',
  },
  {
    id: 'workplace',
    name: 'Workplace scenarios',
    shortName: 'Workplace',
    blurb: 'Communication, feedback, and judgement in real teams.',
    strength: 'cross-functional communication',
    developing: 'cross-functional collaboration',
  },
  {
    id: 'hospitality',
    name: 'Customer service & hospitality',
    shortName: 'Hospitality',
    blurb: 'Guest recovery, front-desk service, food safety, accessibility, payments, and hotel metrics.',
    strength: 'customer service and hospitality',
    developing: 'guest recovery and hospitality operations',
  },
]

export const TOPIC_BY_ID = Object.fromEntries(
  TOPICS.map((topic) => [topic.id, topic]),
) as Record<TopicId, Topic>

export const TOPIC_IDS = TOPICS.map((topic) => topic.id)

export const DIFFICULTY_LABELS = {
  foundation: 'Foundation',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
} as const
