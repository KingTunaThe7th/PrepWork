import { Document, Packer, Paragraph } from 'docx'
import { describe, expect, it } from 'vitest'
import {
  CvImportError,
  extractTextFromCvFile,
  extractTextFromDocx,
  importCvFile,
  inferCvRole,
  parseCvText,
} from './cvImport'

const SAMPLE_CV = `Alex Rivera
Front-End Developer | UI/UX Focus
Example City, Exampleland | alex.rivera@example.com | +1 555 010 0198 | linkedin.com/in/alexrivera | https://alexrivera.example

PROFESSIONAL SUMMARY
Front-end developer with experience building responsive, accessible web interfaces for product teams.

TECHNICAL SKILLS
Front-end: HTML5, CSS3 (Flexbox, Grid), JavaScript, TypeScript, React
Design: Figma, wireframing, WCAG 2.2, accessibility audits
Tools: Git, GitHub, Vite, Playwright

PROFESSIONAL EXPERIENCE
Web Developer | Northwind Studio, Example City
Jan 2024 - Present
• Built responsive marketing pages with semantic HTML and CSS.
• Created reusable React components and documented usage in Storybook.
• Partnered with designers to turn Figma wireframes into accessible interfaces.
Junior Developer | Acme Digital Co., Ltd., Example City
Jun 2022 - Dec 2023
• Maintained legacy JavaScript and fixed cross-browser layout bugs.
• Wrote Vitest unit tests and bug reports for shared UI components.

EDUCATION
Bachelor of Science in Computer Science
Example University — 2022
Diploma in Web Design
Example College, 2020

LANGUAGES
English — Fluent
Khmer — Native

CERTIFICATIONS
Responsive Web Design Certificate — freeCodeCamp, 2023

PROJECTS
Portfolio Website — Built with React and CSS Grid.
Open Source Utility — Added keyboard navigation and ARIA labels.
`

const FIXED_NOW = '2026-03-01T09:00:00.000Z'

describe('parseCvText', () => {
  it('extracts header, contact details, and strips links', () => {
    const document = parseCvText(SAMPLE_CV, { fileName: 'alex-rivera-cv.txt', now: FIXED_NOW })

    expect(document.name).toBe('Alex Rivera')
    expect(document.headline).toBe('Front-End Developer')
    expect(document.email).toBe('alex.rivera@example.com')
    expect(document.phone).toBe('+1 555 010 0198')
    expect(document.location).toBe('Example City, Exampleland')
    expect(document.summary).toBe(
      'Front-end developer with experience building responsive, accessible web interfaces for product teams.',
    )
    expect(document.fileName).toBe('alex-rivera-cv.txt')
    expect(document.uploadedAt).toBe(FIXED_NOW)
    const raw = JSON.stringify(document)
    expect(raw).not.toMatch(/https?:\/\//)
    expect(raw).not.toContain('linkedin.com')
    expect(raw).not.toContain('alexrivera.example')
  })

  it('parses labelled skills, keeping parenthesised lists together', () => {
    const document = parseCvText(SAMPLE_CV)
    expect(document.skillGroups.map((group) => group.label)).toEqual(['Front-end', 'Design', 'Tools'])
    expect(document.skillGroups[0].items).toEqual([
      'HTML5',
      'CSS3 (Flexbox, Grid)',
      'JavaScript',
      'TypeScript',
      'React',
    ])
    expect(document.skillGroups[1].items).toContain('WCAG 2.2')
    expect(document.skillGroups[2].items).toEqual(['Git', 'GitHub', 'Vite', 'Playwright'])
  })

  it('parses multiple roles with dates, companies, locations, and bullets', () => {
    const document = parseCvText(SAMPLE_CV)
    expect(document.experience).toHaveLength(2)
    const [first, second] = document.experience
    expect(first).toMatchObject({
      title: 'Web Developer',
      company: 'Northwind Studio',
      location: 'Example City',
      dates: 'Jan 2024 – Present',
    })
    expect(first.bullets).toHaveLength(3)
    expect(first.bullets[0]).toMatch(/^Built responsive marketing pages/)
    expect(second).toMatchObject({
      title: 'Junior Developer',
      company: 'Acme Digital Co., Ltd.',
      location: 'Example City',
      dates: 'Jun 2022 – Dec 2023',
    })
    expect(second.bullets).toHaveLength(2)
  })

  it('parses education, languages, development, and extra sections', () => {
    const document = parseCvText(SAMPLE_CV)
    expect(document.education).toEqual([
      {
        qualification: 'Bachelor of Science in Computer Science',
        institution: 'Example University',
        detail: '2022',
      },
      { qualification: 'Diploma in Web Design', institution: 'Example College', detail: '2020' },
    ])
    expect(document.languages).toEqual([
      { language: 'English', level: 'Fluent' },
      { language: 'Khmer', level: 'Native' },
    ])
    expect(document.development).toEqual(['Responsive Web Design Certificate — freeCodeCamp, 2023'])
    expect(document.extraSections).toHaveLength(1)
    expect(document.extraSections[0]).toMatchObject({
      title: 'Projects',
      lines: [
        'Portfolio Website — Built with React and CSS Grid.',
        'Open Source Utility — Added keyboard navigation and ARIA labels.',
      ],
    })
  })

  it('supports date-first role blocks and separate company lines', () => {
    const document = parseCvText(`Sam Patel
Operations Coordinator
sam.patel@example.com

WORK EXPERIENCE
Jan 2025 - Present
Operations Coordinator
Example Air Services | Example City, Exampleland
- Coordinated schedules across three regional teams.
- Prepared daily operational reports for management.

EDUCATION
BSc Business Administration
Example University - 2021
`)
    expect(document.experience).toHaveLength(1)
    expect(document.experience[0]).toMatchObject({
      title: 'Operations Coordinator',
      company: 'Example Air Services',
      location: 'Example City, Exampleland',
      dates: 'Jan 2025 – Present',
      bullets: [
        'Coordinated schedules across three regional teams.',
        'Prepared daily operational reports for management.',
      ],
    })
    expect(document.education[0]).toMatchObject({
      qualification: 'BSc Business Administration',
      institution: 'Example University',
      detail: '2021',
    })
  })

  it('parses single-line language pairs and labelled skills on one line', () => {
    const document = parseCvText(`Taylor Nguyen
Designer

SKILLS
Design: Figma — wireframing — prototyping | Research: user interviews, usability testing

LANGUAGES
English (Fluent), Spanish (Basic), Japanese — Elementary
`)
    expect(document.skillGroups.map((group) => group.label)).toEqual(['Design', 'Research'])
    expect(document.skillGroups[0].items).toEqual(['Figma — wireframing — prototyping'])
    expect(document.skillGroups[1].items).toEqual(['user interviews', 'usability testing'])
    expect(document.languages).toEqual([
      { language: 'English', level: 'Fluent' },
      { language: 'Spanish', level: 'Basic' },
      { language: 'Japanese', level: 'Elementary' },
    ])
  })

  it('keeps the text as a summary when no standard headings exist', () => {
    const document = parseCvText(
      'Jordan Lee\nSoftware Engineer | jordan.lee@example.com\nBuilt web applications with React and Node.\nCollaborated with designers on accessible interfaces.',
    )
    expect(document.name).toBe('Jordan Lee')
    expect(document.headline).toBe('Software Engineer')
    expect(document.email).toBe('jordan.lee@example.com')
    expect(document.summary).toContain('Built web applications with React and Node.')
    expect(document.experience).toEqual([])
  })
})

describe('importCvFile headings', () => {
  it('reports zero detected sections for unstructured text', async () => {
    const result = await importCvFile(
      new File(['Jordan Lee\nSoftware Engineer\nBuilt web applications for clients.'], 'jordan.txt', {
        type: 'text/plain',
      }),
    )
    expect(result.sectionsDetected).toBe(0)
    expect(result.document.name).toBe('Jordan Lee')
  })
})

describe('inferCvRole', () => {
  it('matches the four role headlines', () => {
    expect(inferCvRole({ headline: 'Front-End Developer | UI/UX Focus', summary: '' })).toBe('frontend')
    expect(inferCvRole({ headline: 'UI/UX Designer | Front-End Literate', summary: '' })).toBe('ux')
    expect(inferCvRole({ headline: 'QA / Test Engineer | Detail-Driven', summary: '' })).toBe('qa')
    expect(inferCvRole({ headline: 'Front-End Developer | Accessibility Focus', summary: '' })).toBe(
      'accessibility',
    )
  })

  it('falls back to keyword scoring and then to frontend', () => {
    expect(
      inferCvRole({
        headline: 'Software Engineer',
        summary: 'Writes Playwright end-to-end tests, bug reports, and regression checklists.',
      }),
    ).toBe('qa')
    expect(inferCvRole({ headline: 'Software Engineer', summary: '' })).toBe('frontend')
  })
})

describe('extractTextFromDocx', () => {
  it('reads paragraphs and marks bulleted paragraphs', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph('Alex Rivera'),
            new Paragraph('PROFESSIONAL SUMMARY'),
            new Paragraph('Builds accessible interfaces.'),
            new Paragraph('EXPERIENCE'),
            new Paragraph({ text: 'Built responsive pages.', bullet: { level: 0 } }),
            new Paragraph({ text: 'Wrote unit tests.', bullet: { level: 0 } }),
          ],
        },
      ],
    })
    const buffer = await Packer.toBuffer(doc)
    const text = extractTextFromDocx(new Uint8Array(buffer))
    const lines = text.split('\n')
    expect(lines).toContain('Alex Rivera')
    expect(lines).toContain('PROFESSIONAL SUMMARY')
    expect(lines).toContain('• Built responsive pages.')
    expect(lines).toContain('• Wrote unit tests.')

    const parsed = parseCvText(text, { fileName: 'alex.docx', now: FIXED_NOW })
    expect(parsed.name).toBe('Alex Rivera')
    expect(parsed.summary).toBe('Builds accessible interfaces.')
    expect(parsed.experience[0].bullets).toEqual(['Built responsive pages.', 'Wrote unit tests.'])
  })

  it('rejects files that are not valid docx archives', () => {
    expect(() => extractTextFromDocx(new Uint8Array([1, 2, 3]))).toThrow(CvImportError)
  })
})

describe('importCvFile and extractTextFromCvFile', () => {
  it('imports Markdown by stripping formatting and detecting headings', async () => {
    const markdown = `# Alex Rivera

**Front-End Developer | UI/UX Focus**

Example City, Exampleland | alex.rivera@example.com

## Professional Summary

Front-end developer who builds accessible interfaces.

## Technical Skills

- Front-end: HTML5, CSS3, JavaScript, React
- Tools: Git, Vite

## Experience

### Web Developer — Northwind Studio, Example City

*Jan 2024 – Present*

- Built responsive pages with semantic HTML and CSS.
- Wrote Vitest unit tests for shared components.
`
    const result = await importCvFile(new File([markdown], 'alex-rivera-cv.md', { type: 'text/markdown' }))
    expect(result.role).toBe('frontend')
    expect(result.sectionsDetected).toBe(3)
    expect(result.document.name).toBe('Alex Rivera')
    expect(result.document.summary).toBe('Front-end developer who builds accessible interfaces.')
    expect(result.document.skillGroups).toHaveLength(2)
    expect(result.document.experience[0]).toMatchObject({
      title: 'Web Developer',
      company: 'Northwind Studio',
      location: 'Example City',
      dates: 'Jan 2024 – Present',
    })
    expect(result.document.experience[0].bullets).toEqual([
      'Built responsive pages with semantic HTML and CSS.',
      'Wrote Vitest unit tests for shared components.',
    ])
  })

  it('reads plain text files', async () => {
    const text = await extractTextFromCvFile(
      new File(['Jordan Lee\nSoftware Engineer\nBuilt web apps for clients.'], 'jordan.txt', {
        type: 'text/plain',
      }),
    )
    expect(text).toContain('Jordan Lee')
  })

  it('reports helpful errors for unsupported, empty, oversized, or unreadable files', async () => {
    await expect(
      extractTextFromCvFile(new File(['hello'], 'cv.rtf', { type: 'application/rtf' })),
    ).rejects.toThrow(/Unsupported file type/)
    await expect(extractTextFromCvFile(new File([], 'cv.txt', { type: 'text/plain' }))).rejects.toThrow(
      /empty/,
    )
    await expect(
      extractTextFromCvFile(new File(['tiny'], 'cv.txt', { type: 'text/plain' })),
    ).rejects.toThrow(/No readable text/)
    const huge = 'a'.repeat(5 * 1024 * 1024 + 1)
    await expect(extractTextFromCvFile(new File([huge], 'cv.txt', { type: 'text/plain' }))).rejects.toThrow(
      /larger than 5 MB/,
    )
    await expect(
      extractTextFromCvFile(new File([new Uint8Array([1, 2, 3, 4])], 'cv.pdf', { type: 'application/pdf' })),
    ).rejects.toThrow(CvImportError)
  })
})
