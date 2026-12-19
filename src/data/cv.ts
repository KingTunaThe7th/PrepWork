import type { CvRoleId, TopicId } from '../types'

export interface CvRole {
  id: CvRoleId
  label: string
  shortLabel: string
  /** Filename suffix used for exports. */
  fileLabel: string
  /** Headline written under the candidate's name for this target role. */
  headline: string
}

/**
 * Generic target-role definitions. These contain no personal data: they only
 * describe the role a user is tailoring their own uploaded CV towards.
 */
export const CV_ROLES: Record<CvRoleId, CvRole> = {
  frontend: {
    id: 'frontend',
    label: 'Front-End Developer (UI/UX focus)',
    shortLabel: 'Front-End · UI/UX',
    fileLabel: 'Frontend',
    headline: 'Front-End Developer | UI/UX Focus',
  },
  ux: {
    id: 'ux',
    label: 'UI/UX Designer',
    shortLabel: 'UI/UX Design',
    fileLabel: 'UIUX',
    headline: 'UI/UX Designer | Front-End Literate',
  },
  qa: {
    id: 'qa',
    label: 'QA / Test Engineer',
    shortLabel: 'QA & Testing',
    fileLabel: 'QA',
    headline: 'QA / Test Engineer | Detail-Driven',
  },
  accessibility: {
    id: 'accessibility',
    label: 'Accessibility-Focused Front-End Developer',
    shortLabel: 'Front-End · Accessibility',
    fileLabel: 'Accessibility',
    headline: 'Front-End Developer | Accessibility Focus',
  },
}

export const CV_ROLE_LIST: CvRole[] = [
  CV_ROLES.frontend,
  CV_ROLES.ux,
  CV_ROLES.qa,
  CV_ROLES.accessibility,
]

/** Topics that map to CV skills and summary emphasis (workplace scenarios are excluded). */
export const CV_TOPIC_IDS: TopicId[] = [
  'html',
  'css',
  'javascript',
  'react',
  'git',
  'accessibility',
  'ux',
  'performance',
  'testing',
  'security',
]

/**
 * Words and phrases that tie a line of a CV to a quiz topic. Used only to
 * decide ordering/emphasis; matching text is never rewritten or removed.
 */
export const TOPIC_KEYWORDS: Record<TopicId, string[]> = {
  html: ['html', 'html5', 'semantic', 'markup', 'xhtml', 'web forms'],
  css: [
    'css',
    'css3',
    'flexbox',
    'css grid',
    'grid',
    'responsive',
    'mobile-first',
    'sass',
    'scss',
    'tailwind',
    'bootstrap',
    'layout',
    'animation',
    'media quer',
  ],
  javascript: [
    'javascript',
    'typescript',
    'es6',
    'ecmascript',
    'async',
    'await',
    'promise',
    'node.js',
    'nodejs',
    'json',
    'webpack',
    'api',
  ],
  react: [
    'react',
    'react.js',
    'reactjs',
    'next.js',
    'nextjs',
    'redux',
    'hooks',
    'jsx',
    'component',
    'vite',
    'state management',
  ],
  git: ['git', 'github', 'gitlab', 'bitbucket', 'version control', 'pull request', 'branch', 'commit'],
  accessibility: [
    'accessibility',
    'accessible',
    'a11y',
    'wcag',
    'aria',
    'screen reader',
    'keyboard',
    'inclusive',
    'contrast',
    'assistive',
  ],
  ux: [
    'ui/ux',
    'ux',
    'ui',
    'usability',
    'wirefram',
    'prototyp',
    'figma',
    'penpot',
    'sketch',
    'user research',
    'user flow',
    'design system',
    'interaction design',
    'heuristic',
    'persona',
    'user experience',
    'user interface',
    'user testing',
  ],
  performance: [
    'performance',
    'core web vitals',
    'web vitals',
    'lighthouse',
    'lazy loading',
    'lazy-load',
    'lazy load',
    'optimization',
    'optimisation',
    'optimize',
    'optimise',
    'caching',
    'cache',
    'bundle',
    'minification',
    'cdn',
    'page speed',
  ],
  testing: [
    'testing',
    'test',
    'tests',
    'vitest',
    'jest',
    'playwright',
    'cypress',
    'unit test',
    'integration test',
    'end-to-end',
    'e2e',
    'qa',
    'quality assurance',
    'test case',
    'regression',
    'bug report',
    'debugging',
  ],
  security: [
    'security',
    'xss',
    'csrf',
    'https',
    'owasp',
    'authentication',
    'authorization',
    'sanitization',
    'content security policy',
  ],
  workplace: [
    'communication',
    'communicat',
    'collaboration',
    'collaborat',
    'stakeholder',
    'cross-functional',
    'documentation',
    'mentoring',
    'leadership',
    'presentation',
    'training',
  ],
}

/**
 * Role vocabulary used to prioritise skill groups and experience bullets.
 * A bullet or group that mentions more of these terms moves towards the top.
 */
export const ROLE_KEYWORDS: Record<CvRoleId, string[]> = {
  frontend: [
    'front-end',
    'frontend',
    'front end',
    'html',
    'css',
    'javascript',
    'typescript',
    'react',
    'web',
    'ui',
    'ux',
    'responsive',
    'accessibility',
    'accessible',
    'component',
    'interface',
    'website',
    'webpage',
    'web application',
  ],
  ux: [
    'ui/ux',
    'ux',
    'ui',
    'user experience',
    'user interface',
    'usability',
    'user research',
    'wirefram',
    'prototyp',
    'figma',
    'penpot',
    'design system',
    'interaction design',
    'user flow',
    'accessibility',
    'accessible',
    'heuristic',
    'persona',
    'journey',
    'user testing',
  ],
  qa: [
    'qa',
    'quality',
    'test',
    'testing',
    'tester',
    'audit',
    'auditing',
    'validation',
    'validate',
    'verify',
    'verification',
    'accuracy',
    'accurate',
    'documentation',
    'compliance',
    'defect',
    'bug',
    'debug',
    'detail',
    'checklist',
    'review',
    'traceab',
    'cross-check',
  ],
  accessibility: [
    'accessibility',
    'accessible',
    'a11y',
    'wcag',
    'aria',
    'screen reader',
    'keyboard',
    'inclusive',
    'usability',
    'semantic',
    'contrast',
    'focus',
    'assistive',
  ],
}

const WORD_BOUNDARY_KEYWORDS = new Set(['ui', 'ux', 'js', 'qa', 'git', 'web'])

/** Counts how many keywords appear in a piece of text (case-insensitive). */
export function countKeywordHits(text: string, keywords: string[]): number {
  const normalized = text.toLowerCase()
  const words = new Set(normalized.replace(/[^a-z0-9+#.]+/g, ' ').split(' ').filter(Boolean))
  let hits = 0
  for (const keyword of keywords) {
    const needle = keyword.toLowerCase()
    if (WORD_BOUNDARY_KEYWORDS.has(needle)) {
      if (words.has(needle)) hits += 1
    } else if (normalized.includes(needle)) {
      hits += 1
    }
  }
  return hits
}
