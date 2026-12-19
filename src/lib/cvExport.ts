import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from 'docx'
import { getCvTemplate, type CvTemplateDocxStyle } from '../data/cvTemplates'
import type { TailoredCv } from './cvTailor'

function sectionHeading(text: string, style: CvTemplateDocxStyle): Paragraph {
  return new Paragraph({
    keepNext: true,
    spacing: {
      before: style.sectionBefore,
      after: Math.max(40, Math.round(style.sectionBefore * 0.4)),
    },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: style.rule, space: 2 },
    },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: style.sectionSize,
        color: style.headingColor,
        font: style.headingFont,
      }),
    ],
  })
}

function bullet(text: string, style: CvTemplateDocxStyle): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: style.bulletAfter, line: style.lineSpacing },
    children: [new TextRun({ text, size: style.bodySize, color: style.ink, font: style.bodyFont })],
  })
}

/** Builds a single-column, ATS-friendly Word document styled with the chosen template. */
export function createCvDocument(cv: TailoredCv): Document {
  const style = getCvTemplate(cv.template).docx
  const alignment = style.centered ? AlignmentType.CENTER : undefined
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      alignment,
      spacing: { after: Math.max(20, Math.round(style.paragraphAfter * 0.5)) },
      children: [
        new TextRun({
          text: style.uppercaseName ? cv.name.toUpperCase() : cv.name,
          bold: true,
          size: style.nameSize,
          color: style.nameColor,
          font: style.nameFont,
        }),
      ],
    }),
  )

  if (cv.headline) {
    children.push(
      new Paragraph({
        alignment,
        spacing: { after: style.paragraphAfter },
        children: [
          new TextRun({
            text: style.uppercaseHeadline ? cv.headline.toUpperCase() : cv.headline,
            bold: true,
            size: style.headlineSize,
            color: style.accent,
            font: style.bodyFont,
          }),
        ],
      }),
    )
  }

  const contact = [cv.location, cv.email, cv.phone].filter(Boolean).join('  |  ')
  if (contact) {
    children.push(
      new Paragraph({
        alignment,
        spacing: { after: Math.max(60, style.paragraphAfter) },
        children: [new TextRun({ text: contact, size: style.metaSize, color: style.muted, font: style.bodyFont })],
      }),
    )
  }

  if (cv.summary) {
    children.push(sectionHeading('Professional Summary', style))
    children.push(
      new Paragraph({
        spacing: { after: style.paragraphAfter, line: style.lineSpacing },
        children: [new TextRun({ text: cv.summary, size: style.bodySize, color: style.ink, font: style.bodyFont })],
      }),
    )
  }

  const skillGroups = cv.skillGroups.filter((group) => group.items.length > 0)
  if (skillGroups.length > 0) {
    children.push(sectionHeading('Technical Skills', style))
    for (const group of skillGroups) {
      children.push(
        new Paragraph({
          spacing: { after: style.paragraphAfter, line: style.lineSpacing },
          children: [
            new TextRun({
              text: `${group.label}: `,
              bold: true,
              size: style.bodySize,
              color: style.ink,
              font: style.bodyFont,
            }),
            new TextRun({ text: group.items.join('; '), size: style.bodySize, color: style.ink, font: style.bodyFont }),
          ],
        }),
      )
    }
  }

  if (cv.development.length > 0) {
    children.push(sectionHeading('Professional Development', style))
    for (const line of cv.development) children.push(bullet(line, style))
  }

  if (cv.experience.length > 0) {
    children.push(sectionHeading('Experience', style))
    cv.experience.forEach((job, index) => {
      const meta = [job.company, job.location].filter(Boolean).join(', ')
      children.push(
        new Paragraph({
          keepNext: true,
          spacing: {
            before: index === 0 ? Math.round(style.sectionBefore * 0.1) : style.sectionBefore * 0.55,
            after: 0,
            line: style.lineSpacing - 10,
          },
          children: [
            new TextRun({ text: job.title, bold: true, size: style.bodySize, color: style.ink, font: style.bodyFont }),
            ...(meta
              ? [
                  new TextRun({
                    text: `  |  ${meta}`,
                    size: style.bodySize,
                    color: style.ink,
                    font: style.bodyFont,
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
            spacing: { after: Math.max(20, Math.round(style.paragraphAfter * 0.6)), line: style.lineSpacing - 10 },
            children: [
              new TextRun({
                text: job.dates,
                italics: style.italicDates,
                bold: !style.italicDates,
                size: style.metaSize,
                color: style.muted,
                font: style.bodyFont,
              }),
            ],
          }),
        )
      }
      for (const line of job.bullets) children.push(bullet(line, style))
    })
  }

  for (const section of cv.extraSections) {
    if (section.lines.length === 0) continue
    children.push(sectionHeading(section.title, style))
    for (const line of section.lines) children.push(bullet(line, style))
  }

  if (cv.education.length > 0) {
    children.push(sectionHeading('Education', style))
    for (const entry of cv.education) {
      children.push(
        new Paragraph({
          keepNext: true,
          spacing: { after: 0, line: style.lineSpacing - 10 },
          children: [
            new TextRun({
              text: entry.qualification,
              bold: true,
              size: style.bodySize,
              color: style.ink,
              font: style.bodyFont,
            }),
          ],
        }),
      )
      const detail = [entry.institution, entry.detail].filter(Boolean).join(' — ')
      if (detail) {
        children.push(
          new Paragraph({
            spacing: {
              after: Math.max(30, Math.round(style.paragraphAfter * 1.2)),
              line: style.lineSpacing - 10,
            },
            children: [new TextRun({ text: detail, size: style.bodySize, color: style.ink, font: style.bodyFont })],
          }),
        )
      }
    }
  }

  if (cv.languages.length > 0) {
    children.push(sectionHeading('Languages', style))
    children.push(
      new Paragraph({
        spacing: { after: style.paragraphAfter, line: style.lineSpacing - 10 },
        children: [
          new TextRun({
            text: cv.languages
              .map((item) => (item.level ? `${item.language} — ${item.level}` : item.language))
              .join('  |  '),
            size: style.bodySize,
            color: style.ink,
            font: style.bodyFont,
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
          run: { font: style.bodyFont, size: style.bodySize, color: style.ink },
          paragraph: { spacing: { after: style.paragraphAfter, line: style.lineSpacing } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: style.marginTwip,
              bottom: style.marginTwip,
              left: style.marginTwip,
              right: style.marginTwip,
            },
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
  lines.push(`# ${cv.name}`, '')
  if (cv.headline) lines.push(`**${cv.headline}**`, '')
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
