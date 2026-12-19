import { Packer } from 'docx'
import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { CV_ROLES } from '../data/cv'
import type { Attempt, CvDocument, CvProfile, CvTemplateId } from '../types'
import { createCvDocument, cvFileName, cvToDocxBlob, cvToMarkdown } from './cvExport'
import { extractTextFromDocx } from './cvImport'
import { buildTailoredCv } from './cvTailor'
import { DEFAULT_CV_PROFILE } from './storage'

const profile: CvProfile = {
  ...DEFAULT_CV_PROFILE,
  name: 'Alex Rivera',
  headline: 'Front-End Developer',
  email: 'alex.rivera@example.com',
  location: 'Example City, Exampleland',
  phone: '+1 555 010 0198',
}

const document: CvDocument = {
  fileName: 'alex-rivera-cv.docx',
  uploadedAt: '2026-03-01T09:00:00.000Z',
  name: 'Alex Rivera',
  headline: 'Front-End Developer | UI/UX Focus',
  email: 'alex.rivera@example.com',
  phone: '+1 555 010 0198',
  location: 'Example City, Exampleland',
  summary: 'Front-end developer who builds responsive, accessible web interfaces.',
  skillGroups: [
    { id: 'frontend', label: 'Front-end', items: ['HTML5', 'CSS3', 'JavaScript', 'React'] },
    { id: 'tools', label: 'Tools', items: ['Git, GitHub', 'Vite'] },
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
        'Wrote Vitest unit tests for shared components.',
      ],
    },
  ],
  education: [
    { qualification: 'BSc Computer Science', institution: 'Example University', detail: '2022' },
  ],
  languages: [
    { language: 'English', level: 'Fluent' },
    { language: 'Khmer', level: 'Native' },
  ],
  extraSections: [
    { id: 'projects', title: 'Projects', lines: ['Portfolio Website — Built with React and CSS Grid.'] },
  ],
}

function sampleCv(overrides: Partial<CvProfile> = {}, documentOverrides: Partial<CvDocument> = {}, attempt: Attempt | null = null) {
  return buildTailoredCv({
    profile: { ...profile, ...overrides },
    document: { ...document, ...documentOverrides },
    attempt,
  })!.cv
}

describe('cvToMarkdown', () => {
  it('renders the whole CV as structured Markdown in the same order as the preview', () => {
    const cv = sampleCv()
    const markdown = cvToMarkdown(cv)
    expect(markdown.startsWith(`# ${cv.name}\n\n**${cv.headline}**`)).toBe(true)
    const headings = [
      '## Professional Summary',
      '## Technical Skills',
      '## Professional Development',
      '## Experience',
      '## Projects',
      '## Education',
      '## Languages',
    ]
    let previous = -1
    for (const heading of headings) {
      const index = markdown.indexOf(heading)
      expect(index, heading).toBeGreaterThan(previous)
      previous = index
    }
    expect(markdown).toContain(
      'Example City, Exampleland | alex.rivera@example.com | +1 555 010 0198',
    )
    expect(markdown).toContain(cv.summary)
    for (const group of cv.skillGroups) {
      expect(markdown).toContain(`- **${group.label}:** ${group.items.join('; ')}`)
    }
    for (const job of cv.experience) {
      expect(markdown).toContain(`### ${job.title} — ${job.company}, ${job.location}`)
      expect(markdown).toContain(`*${job.dates}*`)
      for (const bullet of job.bullets) expect(markdown).toContain(`- ${bullet}`)
    }
    for (const entry of cv.education) {
      expect(markdown).toContain(`- **${entry.qualification}** — ${entry.institution} — ${entry.detail}`)
    }
    for (const language of cv.languages) {
      expect(markdown).toContain(`- ${language.language} — ${language.level}`)
    }
    expect(markdown).toContain('## Projects')
  })

  it('omits empty contact fields and prints no links, percentages or scores', () => {
    const cv = sampleCv({ phone: '' })
    const markdown = cvToMarkdown(cv)
    expect(markdown).toContain('Example City, Exampleland | alex.rivera@example.com')
    expect(markdown).not.toContain('+1 555')
    expect(markdown).not.toMatch(/%/)
    expect(markdown).not.toMatch(/https?:\/\//)
    expect(markdown).not.toMatch(/\b\d+\s*\/\s*\d+\b/)
    expect(markdown).not.toContain('PrepWork')
    expect(markdown).not.toMatch(/https?:\/\/|www\./i)
  })

  it('omits sections that are empty in the uploaded CV', () => {
    const cv = sampleCv({}, {
      summary: '',
      skillGroups: [],
      development: [],
      experience: [],
      education: [],
      languages: [],
      extraSections: [],
    })
    const markdown = cvToMarkdown(cv)
    for (const heading of [
      'Professional Summary',
      'Technical Skills',
      'Professional Development',
      'Experience',
      'Projects',
      'Education',
      'Languages',
    ]) {
      expect(markdown).not.toContain(`## ${heading}`)
    }
    expect(markdown).toContain('# Alex Rivera')
    expect(markdown).toContain('**Front-End Developer**')
  })

  it('omits the headline when the profile has none and never prints the target role', () => {
    const blankHeadline = sampleCv({ headline: '', targetRole: 'qa' })
    const markdown = cvToMarkdown(blankHeadline)
    expect(markdown.startsWith('# Alex Rivera\n\nExample City, Exampleland')).toBe(true)
    expect(markdown).not.toContain('Front-End Developer (UI/UX focus)')
    expect(markdown).not.toContain('QA / Test Engineer')
    expect(markdown).not.toContain('Detail-Driven')

    // Switching target roles keeps the user's own headline.
    for (const targetRole of ['frontend', 'ux', 'qa', 'accessibility'] as const) {
      const withHeadline = cvToMarkdown(sampleCv({ targetRole }))
      expect(withHeadline).toContain('**Front-End Developer**')
      expect(withHeadline).not.toContain(CV_ROLES[targetRole].label)
    }
  })

  it('includes the developing line when it is present', () => {
    const cv = sampleCv(
      { showDeveloping: true },
      {},
      {
        id: 'attempt-1',
        date: '2026-02-01T10:00:00.000Z',
        config: { mode: 'quick', topics: [], difficulties: [], timed: false },
        answers: [],
        total: 1,
        correct: 0,
        rawPercent: 0,
        weightedPercent: 0,
        durationMs: 1000,
        topics: [
          { topic: 'css', percent: 20, total: 1, correct: 0 },
          { topic: 'html', percent: 100, total: 1, correct: 1 },
        ],
      },
    )
    const markdown = cvToMarkdown(cv)
    expect(markdown).toContain('## Professional Development')
    expect(markdown).toMatch(/- Currently strengthening: advanced CSS layout and architecture\./)
  })
})

describe('cvFileName', () => {
  it('builds a safe filename from the name, role and extension', () => {
    const cv = sampleCv()
    expect(cvFileName(cv, 'docx')).toBe('Alex_Rivera_CV_Frontend.docx')
    expect(cvFileName(sampleCv({ targetRole: 'ux' }), 'md')).toBe('Alex_Rivera_CV_UIUX.md')
    expect(cvFileName(sampleCv({ targetRole: 'qa' }), 'pdf')).toBe('Alex_Rivera_CV_QA.pdf')
    expect(cvFileName(sampleCv({ targetRole: 'accessibility' }), 'docx')).toBe(
      'Alex_Rivera_CV_Accessibility.docx',
    )
  })

  it('strips punctuation and falls back sensibly for blank or non-Latin names', () => {
    expect(cvFileName(sampleCv({ name: "Alex O'Rivera!" }), 'docx')).toBe(
      'Alex_O_Rivera_CV_Frontend.docx',
    )
    expect(cvFileName(sampleCv({ name: '   ' }, { name: '' }), 'docx')).toBe(
      'Your_Name_CV_Frontend.docx',
    )
    expect(cvFileName(sampleCv({ name: 'Alex ធីរីវ៉ាន់' }), 'md')).toBe('Alex_CV_Frontend.md')
  })

  it('covers every role file label uniquely', () => {
    const labels = Object.values(CV_ROLES).map((role) => role.fileLabel)
    expect(new Set(labels).size).toBe(4)
  })
})

describe('docx export', () => {
  it('creates a Document instance and packs a non-empty Word file with the expected text', async () => {
    const cv = sampleCv()
    const doc = createCvDocument(cv)
    expect(doc).toBeInstanceOf(Object)
    const buffer = await Packer.toBuffer(doc)
    expect(buffer.length).toBeGreaterThan(3000)
    // .docx files are ZIP archives.
    expect(buffer[0]).toBe(0x50)
    expect(buffer[1]).toBe(0x4b)

    const text = extractTextFromDocx(new Uint8Array(buffer))
    // The default Classic template uppercases the name and headline.
    expect(text).toContain('ALEX RIVERA')
    expect(text).toContain('FRONT-END DEVELOPER')
    expect(text).toContain('PROFESSIONAL SUMMARY')
    expect(text).toContain('TECHNICAL SKILLS')
    expect(text).toContain('EXPERIENCE')
    expect(text).toContain('Northwind Studio')
    expect(text).toContain('PROJECTS')
    expect(text).toContain('EDUCATION')
    expect(text).toContain('LANGUAGES')
    expect(text).not.toMatch(/https?:\/\//)
    expect(text).not.toMatch(/%/)
    expect(text).not.toContain('QA / Test Engineer')
  })

  it('omits empty sections and an empty headline from the Word file', async () => {
    const cv = sampleCv(
      { headline: '' },
      {
        summary: '',
        skillGroups: [],
        development: [],
        experience: [],
        education: [],
        languages: [],
        extraSections: [],
      },
    )
    const buffer = await Packer.toBuffer(createCvDocument(cv))
    const text = extractTextFromDocx(new Uint8Array(buffer))
    expect(text).toContain('ALEX RIVERA')
    for (const heading of [
      'FRONT-END DEVELOPER',
      'PROFESSIONAL SUMMARY',
      'TECHNICAL SKILLS',
      'EXPERIENCE',
      'EDUCATION',
      'LANGUAGES',
    ]) {
      expect(text).not.toContain(heading)
    }
  })

  it('styles the Word export with each template’s fonts, colours, and spacing', async () => {
    const xmlFor = async (template: CvTemplateId) => {
      const buffer = await Packer.toBuffer(createCvDocument(sampleCv({ template })))
      const files = unzipSync(new Uint8Array(buffer), {
        filter: (file) => file.name === 'word/document.xml',
      })
      return strFromU8(files['word/document.xml'])
    }
    const classic = await xmlFor('classic')
    expect(classic).toContain('Georgia')
    expect(classic).toContain('1F3A5F')
    expect(classic).toMatch(/w:jc w:val="center"/)

    const modern = await xmlFor('modern')
    expect(modern).toContain('Calibri')
    expect(modern).toContain('B93C14')
    expect(modern).not.toContain('Georgia')
    expect(modern).not.toContain('1F3A5F')

    const editorial = await xmlFor('editorial')
    expect(editorial).toContain('Georgia')
    expect(editorial).toContain('9A3412')
    expect(editorial).toMatch(/<w:i\/>/)
    expect(modern).not.toMatch(/<w:i\/>/)

    const compact = await xmlFor('compact')
    expect(compact).toContain('0F6F68')
    expect(compact).toContain('CFE5E2')
    expect(compact).toMatch(/w:top="620"/)

    for (const xml of [classic, modern, editorial, compact]) {
      expect(xml).toContain('Northwind Studio')
      expect(xml).not.toContain('QA / Test Engineer')
      expect(xml).not.toContain('UI/UX Designer')
      expect(xml).not.toContain('Accessibility-Focused')
    }
  })

  it('produces a Blob for browser download with the Word MIME type', async () => {
    const cv = sampleCv()
    const blob = await cvToDocxBlob(cv)
    expect(blob.size).toBeGreaterThan(3000)
    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    const bytes = new Uint8Array(await blob.arrayBuffer())
    expect(bytes[0]).toBe(0x50)
    expect(bytes[1]).toBe(0x4b)
  })
})
