import { describe, expect, it } from 'vitest'
import { CV_ROLES, CV_ROLE_LIST, CV_TOPIC_IDS } from '../data/cv'
import { TOPIC_BY_ID } from '../data/topics'
import type { Attempt, CvDocument, CvProfile, TopicId, TopicScore } from '../types'
import {
  buildTailoredCv,
  formatList,
  getStrongestCvTopics,
  getWeakCvTopics,
} from './cvTailor'
import { DEFAULT_CV_PROFILE } from './storage'

function score(topic: TopicId, percent: number, total = 2, correct = 1): TopicScore {
  return { topic, percent, total, correct }
}

function makeAttempt(topics: TopicScore[], id = 'attempt-1'): Attempt {
  return {
    id,
    date: '2026-02-01T10:00:00.000Z',
    config: { mode: 'standard', topics: [], difficulties: [], timed: false },
    answers: [],
    total: 10,
    correct: 6,
    rawPercent: 60,
    weightedPercent: 60,
    durationMs: 100_000,
    topics,
  }
}

function profile(overrides: Partial<CvProfile> = {}): CvProfile {
  return {
    ...DEFAULT_CV_PROFILE,
    name: 'Alex Rivera',
    headline: 'Front-End Developer',
    email: 'alex.rivera@example.com',
    location: 'Example City, Exampleland',
    ...overrides,
  }
}

function makeDoc(overrides: Partial<CvDocument> = {}): CvDocument {
  return {
    fileName: 'alex-rivera-cv.docx',
    uploadedAt: '2026-03-01T09:00:00.000Z',
    name: 'Alex Rivera',
    headline: 'Front-End Developer | UI/UX Focus',
    email: 'alex.rivera@example.com',
    phone: '+1 555 010 0198',
    location: 'Example City, Exampleland',
    summary: 'Front-end developer who builds responsive, accessible web interfaces.',
    skillGroups: [
      {
        id: 'frontend',
        label: 'Front-end',
        items: [
          'HTML5 — semantic structure',
          'CSS3 — Flexbox, Grid, responsive design',
          'JavaScript — ES6+, async/await',
          'React — components and hooks',
        ],
      },
      {
        id: 'design',
        label: 'Design & accessibility',
        items: [
          'Figma — wireframing, prototyping',
          'Accessibility — WCAG 2.2, ARIA basics, keyboard access',
          'Usability testing',
        ],
      },
      {
        id: 'testing',
        label: 'Testing & QA',
        items: [
          'Playwright — end-to-end tests',
          'Vitest — unit tests',
          'Bug reports and regression checklists',
        ],
      },
      { id: 'tools', label: 'Tools', items: ['Git, GitHub', 'Vite', 'VS Code'] },
    ],
    development: ['Responsive Web Design Certificate — freeCodeCamp, 2023'],
    experience: [
      {
        title: 'Web Developer',
        company: 'Northwind Studio',
        location: 'Example City',
        dates: 'Jan 2024 – Present',
        bullets: [
          'Built responsive marketing pages with semantic HTML and CSS.',
          'Created reusable React components and documented usage.',
          'Partnered with designers to turn wireframes into accessible interfaces.',
          'Audited release documentation and checked data accuracy before launch.',
        ],
      },
      {
        title: 'Junior Developer',
        company: 'Acme Digital Co., Ltd.',
        location: 'Example City',
        dates: 'Jun 2022 – Dec 2023',
        bullets: [
          'Maintained legacy JavaScript and fixed cross-browser layout bugs.',
          'Wrote Vitest unit tests and bug reports for shared UI components.',
        ],
      },
    ],
    education: [
      {
        qualification: 'BSc Computer Science',
        institution: 'Example University',
        detail: '2022',
      },
    ],
    languages: [
      { language: 'English', level: 'Fluent' },
      { language: 'Khmer', level: 'Native' },
    ],
    extraSections: [
      { id: 'projects', title: 'Projects', lines: ['Portfolio Website — Built with React and CSS Grid.'] },
    ],
    ...overrides,
  }
}

describe('formatList', () => {
  it('joins items naturally', () => {
    expect(formatList([])).toBe('')
    expect(formatList(['one'])).toBe('one')
    expect(formatList(['one', 'two'])).toBe('one and two')
    expect(formatList(['one', 'two', 'three'])).toBe('one, two, and three')
    expect(formatList(['a', 'b', 'c', 'd'])).toBe('a, b, c, and d')
  })
})

describe('strong and weak CV topic selection', () => {
  it('returns nothing without an attempt and ignores untested topics', () => {
    expect(getStrongestCvTopics(null)).toEqual([])
    expect(getWeakCvTopics(undefined)).toEqual([])
    const empty = makeAttempt([score('css', 100, 0, 0), score('html', 0, 0, 0)])
    expect(getStrongestCvTopics(empty)).toEqual([])
    expect(getWeakCvTopics(empty)).toEqual([])
  })

  it('treats 60% as strong and 59% as weak, excluding workplace', () => {
    const attempt = makeAttempt([
      score('css', 60),
      score('html', 59),
      score('workplace', 100, 5, 5),
      score('ux', 10),
    ])
    expect(getStrongestCvTopics(attempt, 10)).toEqual(['css'])
    expect(getWeakCvTopics(attempt, 10)).toEqual(['ux', 'html'])
  })

  it('sorts strengths by percent, then question count, then bank order, with a limit', () => {
    const attempt = makeAttempt([
      score('css', 70, 3),
      score('html', 70, 3),
      score('accessibility', 90, 1),
      score('git', 70, 4),
      score('javascript', 70, 3),
    ])
    expect(getStrongestCvTopics(attempt, 10)).toEqual(['accessibility', 'git', 'html', 'css', 'javascript'])
    expect(getStrongestCvTopics(attempt)).toEqual(['accessibility', 'git'])
  })

  it('sorts weaknesses by percent ascending, then question count, then bank order, with a limit', () => {
    const attempt = makeAttempt([
      score('css', 40, 2),
      score('html', 40, 2),
      score('git', 40, 4),
      score('ux', 10, 1),
      score('react', 40, 3),
    ])
    expect(getWeakCvTopics(attempt, 10)).toEqual(['ux', 'git', 'react', 'html', 'css'])
    expect(getWeakCvTopics(attempt)).toEqual(['ux', 'git', 'react'])
  })

  it('keeps the CV topic list free of workplace scenarios and duplicates', () => {
    expect(CV_TOPIC_IDS).not.toContain('workplace')
    expect(new Set(CV_TOPIC_IDS).size).toBe(CV_TOPIC_IDS.length)
  })
})

describe('buildTailoredCv without an uploaded CV', () => {
  it('returns null so nothing personal is shown by default', () => {
    expect(buildTailoredCv({ profile: DEFAULT_CV_PROFILE, document: null, attempt: null })).toBeNull()
    expect(buildTailoredCv({ profile: profile(), document: null, attempt: makeAttempt([]) })).toBeNull()
  })
})

describe('buildTailoredCv from an uploaded CV', () => {
  it('keeps the uploaded facts and wording when no result exists', () => {
    const doc = makeDoc()
    const tailored = buildTailoredCv({ profile: profile(), document: doc, attempt: null })!
    const { cv, rationale, strongest, weak, developingTopics, usedAttemptId } = tailored

    expect(cv.roleId).toBe('frontend')
    expect(cv.roleLabel).toBe(CV_ROLES.frontend.label)
    expect(cv.fileLabel).toBe('Frontend')
    expect(cv.template).toBe('classic')
    // Headline comes from the user's own profile, never from the target role.
    expect(cv.headline).toBe('Front-End Developer')
    expect(cv.name).toBe('Alex Rivera')
    expect(cv.email).toBe('alex.rivera@example.com')
    expect(cv.location).toBe('Example City, Exampleland')
    expect(cv.summary).toBe(doc.summary)
    expect(cv.development).toEqual(doc.development)
    expect(cv.education).toEqual(doc.education)
    expect(cv.languages).toEqual(doc.languages)
    expect(cv.extraSections).toEqual(doc.extraSections)
    // Without a result, frontend emphasis keeps the original role bullet order.
    expect(cv.experience[0].bullets).toEqual(doc.experience[0].bullets)
    for (const job of cv.experience) {
      const original = doc.experience.find((item) => item.title === job.title)!
      expect([...job.bullets].sort()).toEqual([...original.bullets].sort())
    }
    expect(strongest).toEqual([])
    expect(weak).toEqual([])
    expect(developingTopics).toEqual([])
    expect(usedAttemptId).toBeNull()
    expect(rationale[0]).toMatch(/Target role:/)
    expect(rationale.join(' ')).toContain(doc.fileName)
    expect(rationale.join(' ')).toMatch(/Take a knowledge check/)
    expect(rationale.join(' ')).toMatch(/Scores, percentages, and question counts never appear/)
  })

  it('never takes contact details from the document unless they were seeded into the profile', () => {
    const doc = makeDoc()
    const blank = buildTailoredCv({ profile: DEFAULT_CV_PROFILE, document: doc, attempt: null })!
    expect(blank.cv.name).toBe('Alex Rivera')
    expect(blank.cv.headline).toBe('')
    expect(blank.cv.email).toBe('')
    expect(blank.cv.phone).toBe('')
    expect(blank.cv.location).toBe('')
    expect(blank.cv.template).toBe('classic')
    expect(blank.cv.development).toEqual(doc.development)

    const override = buildTailoredCv({
      profile: profile({
        name: '  Alex R.  ',
        headline: '  Product-minded Developer  ',
        email: ' alex@work.example ',
        phone: '  +1 555 010 0000  ',
        location: ' Remote ',
        template: 'modern',
      }),
      document: doc,
      attempt: null,
    })!
    expect(override.cv.name).toBe('Alex R.')
    expect(override.cv.headline).toBe('Product-minded Developer')
    expect(override.cv.template).toBe('modern')
    expect(override.cv.email).toBe('alex@work.example')
    expect(override.cv.phone).toBe('+1 555 010 0000')
    expect(override.cv.location).toBe('Remote')

    const nameless = buildTailoredCv({
      profile: DEFAULT_CV_PROFILE,
      document: makeDoc({ name: '   ' }),
      attempt: null,
    })!
    expect(nameless.cv.name).toBe('Your Name')
  })

  it('orders skill groups by relevance to the target role', () => {
    const doc = makeDoc()
    const firstGroupFor = (roleId: 'frontend' | 'ux' | 'qa' | 'accessibility') =>
      buildTailoredCv({
        profile: profile({ targetRole: roleId }),
        document: doc,
        attempt: null,
      })!.cv.skillGroups[0].id
    expect(firstGroupFor('frontend')).toBe('frontend')
    expect(firstGroupFor('ux')).toBe('design')
    expect(firstGroupFor('qa')).toBe('testing')
    expect(firstGroupFor('accessibility')).toBe('design')
  })

  it('reorders experience bullets by target role without dropping any', () => {
    const doc = makeDoc()
    const qa = buildTailoredCv({ profile: profile({ targetRole: 'qa' }), document: doc, attempt: null })!
    expect(qa.cv.experience[0].bullets[0]).toBe(
      'Audited release documentation and checked data accuracy before launch.',
    )
    expect(qa.cv.experience[1].bullets[0]).toBe(
      'Wrote Vitest unit tests and bug reports for shared UI components.',
    )
    const frontend = buildTailoredCv({
      profile: profile({ targetRole: 'frontend' }),
      document: doc,
      attempt: null,
    })!
    expect(frontend.cv.experience[0].bullets).toEqual(doc.experience[0].bullets)
    for (const job of qa.cv.experience) {
      expect([...job.bullets].sort()).toEqual(
        [...doc.experience.find((item) => item.title === job.title)!.bullets].sort(),
      )
    }
  })

  it('never adds a developing line without a result, even if the switch is on', () => {
    const tailored = buildTailoredCv({
      profile: profile({ showDeveloping: true }),
      document: makeDoc(),
      attempt: null,
    })!
    expect(tailored.cv.development).toEqual(makeDoc().development)
    expect(tailored.cv.development.join(' ')).not.toMatch(/Currently strengthening/)
  })
})

describe('buildTailoredCv with a result', () => {
  const attempt = makeAttempt(
    [
      score('css', 100, 2, 2),
      score('accessibility', 80, 3, 2),
      score('javascript', 60, 2, 1),
      score('html', 59, 1, 0),
      score('ux', 40, 2, 0),
      score('git', 20, 2, 0),
      score('react', 0, 0, 0),
      score('workplace', 100, 5, 5),
    ],
    'attempt-xyz',
  )

  it('appends the two strongest areas to the uploaded summary without scores', () => {
    const doc = makeDoc()
    const { cv, rationale, strongest, weak, developingTopics, usedAttemptId } = buildTailoredCv({
      profile: profile(),
      document: doc,
      attempt,
    })!
    expect(strongest).toEqual(['css', 'accessibility'])
    expect(weak).toEqual(['git', 'ux', 'html'])
    expect(developingTopics).toEqual([])
    expect(usedAttemptId).toBe('attempt-xyz')
    expect(cv.summary).toBe(
      `${doc.summary} Strongest areas: CSS layout and accessible interface design.`,
    )
    expect(cv.development).toEqual(doc.development)
    expect(rationale.join(' ')).toMatch(/Summary highlights your strongest assessed areas \(CSS and A11y\)/)
    expect(rationale.join(' ')).toMatch(
      /“Currently strengthening” is off\. Switch it on if you want the CV to name Git, UI\/UX, and HTML\./,
    )
    expect(rationale.join(' ')).toMatch(/Scores, percentages, and question counts never appear on the CV\./)
  })

  it('adds a currently strengthening line only when the switch is on', () => {
    const doc = makeDoc()
    const { cv, rationale, developingTopics } = buildTailoredCv({
      profile: profile({ showDeveloping: true }),
      document: doc,
      attempt,
    })!
    expect(developingTopics).toEqual(['git', 'ux', 'html'])
    expect(cv.development).toEqual([
      ...doc.development,
      `Currently strengthening: ${TOPIC_BY_ID.git.developing}, ${TOPIC_BY_ID.ux.developing}, and ${TOPIC_BY_ID.html.developing}.`,
    ])
    expect(rationale.join(' ')).toMatch(
      /“Currently strengthening” names Git, UI\/UX, and HTML because you switched it on \(topics below 60%\)\./,
    )
    // The summary is unaffected by the toggle.
    expect(cv.summary).toBe(
      `${doc.summary} Strongest areas: CSS layout and accessible interface design.`,
    )
  })

  it('uses the singular phrasing for a single strongest area', () => {
    const single = makeAttempt([score('css', 75, 2, 2), score('html', 50, 1, 0)])
    const { cv } = buildTailoredCv({
      profile: profile({ showDeveloping: true }),
      document: makeDoc(),
      attempt: single,
    })!
    expect(cv.summary).toBe(
      `${makeDoc().summary} Strongest area: CSS layout.`,
    )
    expect(cv.development.at(-1)).toBe(
      `Currently strengthening: ${TOPIC_BY_ID.html.developing}.`,
    )
  })

  it('keeps the uploaded summary neutral when nothing reaches 60%', () => {
    const doc = makeDoc()
    const allWeak = makeAttempt([score('html', 50, 2, 1), score('css', 30, 2, 0)])
    const { cv, rationale, strongest, developingTopics } = buildTailoredCv({
      profile: profile({ showDeveloping: true }),
      document: doc,
      attempt: allWeak,
    })!
    expect(strongest).toEqual([])
    expect(developingTopics).toEqual(['css', 'html'])
    expect(cv.summary).toBe(doc.summary)
    expect(cv.summary).not.toMatch(/Strongest/)
    expect(rationale.join(' ')).toMatch(/No assessed topic reached 60%/)
    expect(cv.development.at(-1)).toBe(
      `Currently strengthening: ${TOPIC_BY_ID.css.developing} and ${TOPIC_BY_ID.html.developing}.`,
    )
  })

  it('shows only the strength line when the uploaded CV has no summary', () => {
    const strong = makeAttempt([score('css', 80, 2, 2)])
    const { cv } = buildTailoredCv({
      profile: profile(),
      document: makeDoc({ summary: '' }),
      attempt: strong,
    })!
    expect(cv.summary).toBe('Strongest area: CSS layout.')
  })

  it('adds nothing to developing when every assessed topic is at or above 60%', () => {
    const doc = makeDoc()
    const strong = makeAttempt([score('css', 60, 2, 1), score('html', 60, 2, 1)])
    const { cv, rationale, strongest, weak } = buildTailoredCv({
      profile: profile({ showDeveloping: true }),
      document: doc,
      attempt: strong,
    })!
    expect(strongest).toEqual(['html', 'css'])
    expect(weak).toEqual([])
    expect(cv.development).toEqual(doc.development)
    expect(rationale.join(' ')).toMatch(/No assessed topic fell below 60%/)
    expect(cv.development.join(' ')).not.toMatch(/Currently strengthening/)
  })

  it('reorders skill items so stronger assessed topics lead, keeping unassessed items last', () => {
    const ordering = makeAttempt([
      score('css', 100, 2, 2),
      score('javascript', 60, 2, 1),
      score('html', 50, 2, 1),
      score('ux', 20, 2, 0),
    ])
    const { cv } = buildTailoredCv({ profile: profile(), document: makeDoc(), attempt: ordering })!
    const frontend = cv.skillGroups.find((group) => group.id === 'frontend')!
    expect(frontend.items.map((item) => item.split(' ')[0])).toEqual([
      'CSS3',
      'JavaScript',
      'HTML5',
      'React',
    ])
    const design = cv.skillGroups.find((group) => group.id === 'design')!
    expect(design.items[0]).toMatch(/^Figma/)
    expect(design.items[1]).toMatch(/^Usability/)
    expect(design.items[2]).toMatch(/^Accessibility/)
    // Testing and Tools have no assessed topics in this attempt: order is preserved.
    expect(cv.skillGroups.find((group) => group.id === 'testing')!.items).toEqual(
      makeDoc().skillGroups.find((group) => group.id === 'testing')!.items,
    )
    expect(cv.skillGroups.find((group) => group.id === 'tools')!.items).toEqual(
      makeDoc().skillGroups.find((group) => group.id === 'tools')!.items,
    )
  })

  it('reorders experience bullets by relevance while keeping every fact intact', () => {
    const doc = makeDoc()
    const { cv } = buildTailoredCv({ profile: profile(), document: doc, attempt })!
    for (const job of cv.experience) {
      const original = doc.experience.find((item) => item.title === job.title)!
      expect(job.company).toBe(original.company)
      expect(job.location).toBe(original.location)
      expect(job.dates).toBe(original.dates)
      expect([...job.bullets].sort()).toEqual([...original.bullets].sort())
    }
    expect(cv.experience[0].bullets[0]).toMatch(/responsive marketing pages/)
    // Worked-example safety: education, languages and extra sections pass through.
    expect(cv.education).toEqual(doc.education)
    expect(cv.languages).toEqual(doc.languages)
    expect(cv.extraSections).toEqual(doc.extraSections)
  })
})

describe('role variants', () => {
  it('offers four role profiles with generic, unique labels and file labels', () => {
    expect(CV_ROLE_LIST).toHaveLength(4)
    expect(new Set(CV_ROLE_LIST.map((role) => role.label)).size).toBe(4)
    expect(new Set(CV_ROLE_LIST.map((role) => role.fileLabel)).size).toBe(4)
    for (const role of CV_ROLE_LIST) {
      expect(role.label.length).toBeGreaterThan(5)
      expect('headline' in role).toBe(false)
    }
  })

  it('applies the role emphasis and file label without printing the role on the CV', () => {
    const attempt = makeAttempt([score('ux', 90, 2, 2), score('css', 30, 2, 0)])
    for (const roleId of ['frontend', 'ux', 'qa', 'accessibility'] as const) {
      const { cv } = buildTailoredCv({
        profile: profile({ targetRole: roleId, showDeveloping: true }),
        document: makeDoc(),
        attempt,
      })!
      const role = CV_ROLES[roleId]
      expect(cv.roleId).toBe(roleId)
      expect(cv.roleLabel).toBe(role.label)
      expect(cv.fileLabel).toBe(role.fileLabel)
      // Switching the target role never changes or injects the CV headline.
      expect(cv.headline).toBe('Front-End Developer')
      expect(cv.template).toBe('classic')
      expect(cv.summary).toBe(`${makeDoc().summary} Strongest area: UI/UX fundamentals.`)
      // None of the printed CV content carries the target role label.
      const printed = JSON.stringify({
        headline: cv.headline,
        summary: cv.summary,
        skillGroups: cv.skillGroups,
        development: cv.development,
        experience: cv.experience,
        education: cv.education,
        languages: cv.languages,
        extraSections: cv.extraSections,
      })
      expect(printed).not.toContain(role.label)
      expect(cv.development.at(-1)).toBe(`Currently strengthening: ${TOPIC_BY_ID.css.developing}.`)
      expect(cv.education).toEqual(makeDoc().education)
      expect(cv.languages).toEqual(makeDoc().languages)
    }
  })

  it('passes the selected template through and falls back to classic for unknown values', () => {
    for (const template of ['classic', 'modern', 'editorial', 'compact'] as const) {
      const { cv } = buildTailoredCv({
        profile: profile({ template }),
        document: makeDoc(),
        attempt: null,
      })!
      expect(cv.template).toBe(template)
    }
    const fallback = buildTailoredCv({
      profile: profile({ template: 'unknown' as never }),
      document: makeDoc(),
      attempt: null,
    })!
    expect(fallback.cv.template).toBe('classic')
  })
})

describe('CV content guarantees', () => {
  const attempt = makeAttempt([
    score('css', 95, 2, 2),
    score('html', 70, 2, 2),
    score('git', 50, 2, 1),
    score('ux', 30, 2, 0),
    score('security', 10, 2, 0),
    score('workplace', 0, 5, 0),
  ])

  it('never prints scores, percentages, counts, quiz terms or workplace topics', () => {
    for (const roleId of ['frontend', 'ux', 'qa', 'accessibility'] as const) {
      for (const showDeveloping of [false, true]) {
        const { cv } = buildTailoredCv({
          profile: profile({ targetRole: roleId, showDeveloping }),
          document: makeDoc(),
          attempt,
        })!
        const text = JSON.stringify(cv)
        expect(text).not.toMatch(/%/)
        expect(text).not.toMatch(/\b\d+\s*\/\s*\d+\b/)
        expect(text).not.toMatch(
          /\b(correct|incorrect|quiz|score|scores|percent|percentage|attempt)\b/i,
        )
        expect(text).not.toContain(TOPIC_BY_ID.workplace.developing)
        expect(text).not.toContain(TOPIC_BY_ID.workplace.strength)
        expect(text).not.toContain(attempt.id)
      }
    }
  })

  it('never adds links, project sections, or PrepWork promotion', () => {
    for (const role of CV_ROLE_LIST) {
      for (const attemptValue of [null, attempt]) {
        const { cv } = buildTailoredCv({
          profile: profile({ targetRole: role.id, phone: '+1 555 010 0000' }),
          document: makeDoc(),
          attempt: attemptValue,
        })!
        const text = JSON.stringify(cv).toLowerCase()
        expect(text).not.toMatch(/https?:\/\//)
        expect(text).not.toMatch(/www\./)
        expect(text).not.toContain('github.com')
        expect(text).not.toContain('linkedin')
        expect(text).not.toContain('prepwork')
        // The only project section is the user's own uploaded one, passed through unchanged.
        expect(cv.extraSections).toEqual(makeDoc().extraSections)
      }
    }
  })

  it('keeps the shipped role configuration free of personal data and promotion', () => {
    const roleText = JSON.stringify(CV_ROLE_LIST)
    expect(roleText).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/)
    expect(roleText).not.toMatch(/https?:\/\//)
    expect(roleText.toLowerCase()).not.toContain('prepwork')
    expect(DEFAULT_CV_PROFILE).toMatchObject({
      name: '',
      headline: '',
      email: '',
      location: '',
      phone: '',
      template: 'classic',
    })
  })
})
