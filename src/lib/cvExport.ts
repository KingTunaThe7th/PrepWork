import { BorderStyle, Document, Packer, Paragraph, TextRun } from 'docx'
import type { TailoredCv } from './cvTailor'

const FONT = 'Arial'
const INK = '1A1A1A'
const MUTED = '4B5563'
const ACCENT = '9A3412'
const RULE = 'B8B2A7'

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 200, after: 80 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 2 },
    },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: 19,
        color: INK,
        font: FONT,
      }),
    ],
  })
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 30, line: 260 },
    children: [new TextRun({ text, size: 20, color: INK, font: FONT })],
  })
}

/** Builds a single-column, ATS-friendly Word document from the tailored CV. */
export function createCvDocument(cv: TailoredCv): Document {
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      spacing: { after: 20 },
      children: [new TextRun({ text: cv.name, bold: true, size: 36, color: INK, font: FONT })],
    }),
    new Paragraph({
      spacing: { after: 50 },
      children: [new TextRun({ text: cv.headline, bold: true, size: 21, color: ACCENT, font: FONT })],
    }),
  )

  const contact = [cv.location, cv.email, cv.phone].filter(Boolean).join('  |  ')
  if (contact) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: contact, size: 18, color: MUTED, font: FONT })],
      }),
    )
  }

  if (cv.summary) {
    children.push(sectionHeading('Professional Summary'))
    children.push(
      new Paragraph({
        spacing: { after: 40, line: 260 },
        children: [new TextRun({ text: cv.summary, size: 20, color: INK, font: FONT })],
      }),
    )
  }

  const skillGroups = cv.skillGroups.filter((group) => group.items.length > 0)
  if (skillGroups.length > 0) {
    children.push(sectionHeading('Technical Skills'))
    for (const group of skillGroups) {
      children.push(
        new Paragraph({
          spacing: { after: 40, line: 260 },
          children: [
            new TextRun({ text: `${group.label}: `, bold: true, size: 20, color: INK, font: FONT }),
            new TextRun({ text: group.items.join('; '), size: 20, color: INK, font: FONT }),
          ],
        }),
      )
    }
  }

  if (cv.development.length > 0) {
    children.push(sectionHeading('Professional Development'))
    for (const line of cv.development) children.push(bullet(line))
  }

  if (cv.experience.length > 0) {
    children.push(sectionHeading('Experience'))
    cv.experience.forEach((job, index) => {
      const meta = [job.company, job.location].filter(Boolean).join(', ')
      children.push(
        new Paragraph({
          keepNext: true,
          spacing: { before: index === 0 ? 20 : 110, after: 0, line: 250 },
          children: [
            new TextRun({ text: job.title, bold: true, size: 20, color: INK, font: FONT }),
            ...(meta
              ? [
                  new TextRun({
                    text: `  |  ${meta}`,
                    size: 20,
                    color: INK,
                    font: FONT,
                  }),
                ]
              : []),
          ],
        }),
      )
      if (job.dates) {
        children.push(
          new Paragraph({
            keepNext: true,
            spacing: { after: 30, line: 250 },
            children: [
              new TextRun({ text: job.dates, italics: true, size: 18, color: MUTED, font: FONT }),
            ],
          }),
        )
      }
      for (const line of job.bullets) children.push(bullet(line))
    })
  }

  for (const section of cv.extraSections) {
    if (section.lines.length === 0) continue
    children.push(sectionHeading(section.title))
    for (const line of section.lines) children.push(bullet(line))
  }

  if (cv.education.length > 0) {
    children.push(sectionHeading('Education'))
    for (const entry of cv.education) {
      children.push(
        new Paragraph({
          keepNext: true,
          spacing: { after: 0, line: 250 },
          children: [
            new TextRun({ text: entry.qualification, bold: true, size: 20, color: INK, font: FONT }),
          ],
        }),
      )
      const detail = [entry.institution, entry.detail].filter(Boolean).join(' — ')
      if (detail) {
        children.push(
          new Paragraph({
            spacing: { after: 70, line: 250 },
            children: [new TextRun({ text: detail, size: 20, color: INK, font: FONT })],
          }),
        )
      }
    }
  }

  if (cv.languages.length > 0) {
    children.push(sectionHeading('Languages'))
    children.push(
      new Paragraph({
        spacing: { after: 40, line: 250 },
        children: [
          new TextRun({
            text: cv.languages
              .map((item) => (item.level ? `${item.language} — ${item.level}` : item.language))
              .join('  |  '),
            size: 20,
            color: INK,
            font: FONT,
          }),
        ],
      }),
    )
  }

  return new Document({
    creator: cv.name,
    title: `${cv.name} — Curriculum Vitae`,
    description: 'ATS-friendly CV',
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 20, color: INK },
          paragraph: { spacing: { after: 40, line: 250 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 680, bottom: 680, left: 820, right: 820 },
          },
        },
        children,
      },
    ],
  })
}

/** Browser download: pack the CV into a .docx Blob. */
export function cvToDocxBlob(cv: TailoredCv): Promise<Blob> {
  return Packer.toBlob(createCvDocument(cv))
}

export function cvToMarkdown(cv: TailoredCv): string {
  const lines: string[] = []
  lines.push(`# ${cv.name}`, '', `**${cv.headline}**`, '')
  const contact = [cv.location, cv.email, cv.phone].filter(Boolean).join(' | ')
  if (contact) lines.push(contact, '')
  if (cv.summary) lines.push('## Professional Summary', '', cv.summary, '')

  const skillGroups = cv.skillGroups.filter((group) => group.items.length > 0)
  if (skillGroups.length > 0) {
    lines.push('## Technical Skills', '')
    for (const group of skillGroups) {
      lines.push(`- **${group.label}:** ${group.items.join('; ')}`)
    }
    lines.push('')
  }

  if (cv.development.length > 0) {
    lines.push('## Professional Development', '')
    for (const line of cv.development) lines.push(`- ${line}`)
    lines.push('')
  }

  if (cv.experience.length > 0) {
    lines.push('## Experience', '')
    for (const job of cv.experience) {
      const meta = [job.company, job.location].filter(Boolean).join(', ')
      lines.push(`### ${job.title}${meta ? ` — ${meta}` : ''}`, '')
      if (job.dates) lines.push(`*${job.dates}*`, '')
      for (const line of job.bullets) lines.push(`- ${line}`)
      lines.push('')
    }
  }

  for (const section of cv.extraSections) {
    if (section.lines.length === 0) continue
    lines.push(`## ${section.title}`, '')
    for (const line of section.lines) lines.push(`- ${line}`)
    lines.push('')
  }

  if (cv.education.length > 0) {
    lines.push('## Education', '')
    for (const entry of cv.education) {
      const detail = [entry.institution, entry.detail].filter(Boolean).join(' — ')
      lines.push(`- **${entry.qualification}**${detail ? ` — ${detail}` : ''}`)
    }
    lines.push('')
  }

  if (cv.languages.length > 0) {
    lines.push('## Languages', '')
    for (const item of cv.languages) {
      lines.push(`- ${item.language}${item.level ? ` — ${item.level}` : ''}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

export function cvFileName(cv: TailoredCv, extension: string): string {
  const safeName =
    cv.name
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'CV'
  return `${safeName}_CV_${cv.fileLabel}.${extension}`
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
