import { strFromU8, unzipSync } from 'fflate'
import { CV_ROLE_LIST, ROLE_KEYWORDS, countKeywordHits } from '../data/cv'
import type {
  CvDocument,
  CvEducationEntry,
  CvExperienceEntry,
  CvExtraSection,
  CvLanguageEntry,
  CvRoleId,
  CvSkillGroup,
} from '../types'

export const MAX_CV_FILE_BYTES = 5 * 1024 * 1024
export const ACCEPTED_CV_EXTENSIONS = ['.docx', '.pdf', '.txt', '.md'] as const

const MAX_TEXT_LENGTH = 120_000
const MAX_SUMMARY_LENGTH = 2500
const MAX_BULLET_LENGTH = 400
const MAX_ITEM_LENGTH = 120

/** A user-facing problem with reading or parsing an uploaded CV. */
export class CvImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CvImportError'
  }
}

export interface CvImportResult {
  document: CvDocument
  /** Best target-role guess based on the uploaded headline and summary. */
  role: CvRoleId
  /** Number of recognised section headings found in the text. */
  sectionsDetected: number
}

/* -------------------------------------------------------------------------- */
/* Reading uploaded files                                                     */
/* -------------------------------------------------------------------------- */

async function readFileBytes(file: File): Promise<Uint8Array> {
  if (typeof file.arrayBuffer === 'function') {
    return new Uint8Array(await file.arrayBuffer())
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer))
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'))
    reader.readAsArrayBuffer(file)
  })
}

async function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text()
  const bytes = await readFileBytes(file)
  return new TextDecoder().decode(bytes)
}

function stripMarkdown(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/```[a-z0-9-]*\n?/gi, '\n')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/\*\*|__/g, '')
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|$)/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^(\s*)[-*+]\s+/gm, '$1• ')
}

/**
 * Extracts readable paragraph text from a .docx archive using its main
 * document part. Numbered/bulleted Word paragraphs are marked with a bullet.
 */
export function extractTextFromDocx(bytes: Uint8Array): string {
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(bytes, { filter: (file) => file.name === 'word/document.xml' })
  } catch {
    throw new CvImportError(
      'Could not open that Word document. Re-save it as .docx, or upload a text-based PDF, .txt, or .md file.',
    )
  }
  const xmlBytes = files['word/document.xml']
  if (!xmlBytes) {
    throw new CvImportError('That .docx file has no readable document text.')
  }
  if (typeof DOMParser === 'undefined') {
    throw new CvImportError('This browser cannot read .docx files. Upload a .txt or .md version instead.')
  }
  const parsed = new DOMParser().parseFromString(strFromU8(xmlBytes), 'application/xml')
  if (parsed.getElementsByTagName('parsererror').length > 0) {
    throw new CvImportError('Could not read that Word document. Re-save it as .docx or upload a PDF version.')
  }
  const paragraphs = Array.from(parsed.getElementsByTagName('*')).filter(
    (element) =>
      element.localName === 'p' && (element.namespaceURI ?? '').toLowerCase().includes('wordprocessingml'),
  )
  const lines: string[] = []
  for (const paragraph of paragraphs) {
    const parts: string[] = []
    let numbered = false
    for (const node of Array.from(paragraph.getElementsByTagName('*'))) {
      if (node.localName === 'numPr') numbered = true
      else if (node.localName === 't') parts.push(node.textContent ?? '')
      else if (node.localName === 'tab' || node.localName === 'br' || node.localName === 'cr') parts.push(' ')
    }
    const text = parts.join('').replace(/\s+/g, ' ').trim()
    if (text) lines.push(`${numbered ? '• ' : ''}${text}`)
  }
  return lines.join('\n')
}

async function extractTextFromPdf(bytes: Uint8Array): Promise<string> {
  try {
    const { extractText, getDocumentProxy } = await import('unpdf')
    const pdf = await getDocumentProxy(bytes, { verbosity: 0 })
    try {
      const result = await extractText(pdf, { mergePages: true })
      return Array.isArray(result.text) ? result.text.join('\n') : result.text
    } finally {
      await pdf.loadingTask.destroy()
    }
  } catch (error) {
    const name = error instanceof Error ? error.name : ''
    if (name === 'PasswordException') {
      throw new CvImportError(
        'This PDF is password-protected. Remove the password, or upload a .docx, .txt, or .md version.',
      )
    }
    if (error instanceof CvImportError) throw error
    throw new CvImportError(
      'Could not read that PDF. Try exporting it again as a text-based PDF, or upload a .docx, .txt, or .md file.',
    )
  }
}

/** Extracts plain text from a .docx, .pdf, .txt, or .md file entirely in the browser. */
export async function extractTextFromCvFile(file: File): Promise<string> {
  const extension = file.name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? ''
  if (!(ACCEPTED_CV_EXTENSIONS as readonly string[]).includes(extension)) {
    throw new CvImportError('Unsupported file type. Upload a .docx, .pdf, .txt, or .md file.')
  }
  if (file.size === 0) throw new CvImportError('That file is empty.')
  if (file.size > MAX_CV_FILE_BYTES) {
    throw new CvImportError('That file is larger than 5 MB. Upload a smaller CV file.')
  }

  let raw: string
  if (extension === '.txt') {
    raw = await readFileText(file)
  } else if (extension === '.md') {
    raw = stripMarkdown(await readFileText(file))
  } else if (extension === '.docx') {
    raw = extractTextFromDocx(await readFileBytes(file))
  } else {
    raw = await extractTextFromPdf(await readFileBytes(file))
  }

  const normalized = raw.replace(/\r\n?/g, '\n').trim()
  if (normalized.length < 20) {
    throw new CvImportError(
      'No readable text was found in that file. If it is a scanned image, upload a text-based PDF, .docx, .txt, or .md file.',
    )
  }
  return normalized.slice(0, MAX_TEXT_LENGTH)
}

/* -------------------------------------------------------------------------- */
/* Text parsing                                                               */
/* -------------------------------------------------------------------------- */

type SectionKind =
  | 'summary'
  | 'skills'
  | 'experience'
  | 'education'
  | 'languages'
  | 'development'
  | 'extra'

interface SectionGroup {
  kind: SectionKind
  title: string
  aliases: string[]
}

const EXTRA_TITLES: Record<string, string> = {
  'projects': 'Projects',
  'personal projects': 'Projects',
  'selected projects': 'Projects',
  'academic projects': 'Projects',
  'key projects': 'Projects',
  'side projects': 'Projects',
  'portfolio projects': 'Projects',
  'awards': 'Awards & Honors',
  'honors': 'Awards & Honors',
  'honours': 'Awards & Honors',
  'awards & honors': 'Awards & Honors',
  'awards and honors': 'Awards & Honors',
  'honors & awards': 'Awards & Honors',
  'achievements': 'Awards & Honors',
  'volunteer': 'Volunteer Experience',
  'volunteering': 'Volunteer Experience',
  'volunteer experience': 'Volunteer Experience',
  'volunteer work': 'Volunteer Experience',
  'community involvement': 'Volunteer Experience',
  'publications': 'Publications',
  'research': 'Publications',
  'papers': 'Publications',
  'presentations': 'Publications',
  'interests': 'Interests',
  'hobbies': 'Interests',
  'personal interests': 'Interests',
  'references': 'References',
  'referees': 'References',
  'activities': 'Activities & Leadership',
  'leadership': 'Activities & Leadership',
  'leadership & activities': 'Activities & Leadership',
  'activities & leadership': 'Activities & Leadership',
  'extracurricular activities': 'Activities & Leadership',
  'leadership experience': 'Activities & Leadership',
}

const SECTION_GROUPS: SectionGroup[] = [
  {
    kind: 'summary',
    title: 'Summary',
    aliases: [
      'professional summary',
      'summary',
      'profile',
      'professional profile',
      'about me',
      'about',
      'career objective',
      'objective',
      'career summary',
      'personal statement',
      'overview',
    ],
  },
  {
    kind: 'skills',
    title: 'Skills',
    aliases: [
      'technical skills',
      'skills',
      'key skills',
      'core skills',
      'skills & tools',
      'skills and tools',
      'core competencies',
      'competencies',
      'core skills & competencies',
      'core skills and competencies',
      'skills & competencies',
      'skills and competencies',
      'key competencies',
      'technical proficiencies',
      'areas of expertise',
      'expertise',
      'technologies',
      'tools & technologies',
      'skills & abilities',
      'skills and abilities',
    ],
  },
  {
    kind: 'experience',
    title: 'Experience',
    aliases: [
      'experience',
      'work experience',
      'professional experience',
      'employment',
      'employment history',
      'work history',
      'relevant experience',
      'career history',
      'professional background',
    ],
  },
  {
    kind: 'education',
    title: 'Education',
    aliases: [
      'education',
      'academic background',
      'educational background',
      'education & training',
      'education and training',
      'education & qualifications',
      'education and qualifications',
      'qualifications & education',
      'academic qualifications',
      'academic history',
      'qualifications',
      'educational qualifications',
    ],
  },
  {
    kind: 'languages',
    title: 'Languages',
    aliases: ['languages', 'language skills', 'spoken languages', 'language proficiency'],
  },
  {
    kind: 'development',
    title: 'Professional Development',
    aliases: [
      'professional development',
      'certifications',
      'certification',
      'certificates',
      'courses',
      'training',
      'professional training',
      'licenses & certifications',
      'continuing education',
    ],
  },
  {
    kind: 'extra',
    title: 'Extra',
    aliases: Object.keys(EXTRA_TITLES),
  },
]

const HEADING_LOOKUP = new Map<string, { kind: SectionKind; title: string }>()
for (const group of SECTION_GROUPS) {
  for (const alias of group.aliases) {
    HEADING_LOOKUP.set(alias, {
      kind: group.kind,
      title: group.kind === 'extra' ? (EXTRA_TITLES[alias] ?? alias) : group.title,
    })
  }
}

const BULLET_RE = /^\s*(?:[-*+•‣▪▫◦●○◆◇►▶»–—]|\d{1,2}[.)]|\?)\s+/

function matchHeading(line: string): { kind: SectionKind; title: string } | null {
  if (line.length > 50) return null
  if (BULLET_RE.test(line)) return null
  const normalized = line
    .replace(/[:：]\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
  return HEADING_LOOKUP.get(normalized) ?? null
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s|]+/gi
const SOCIAL_RE =
  /\b(?:linkedin\.com|github\.com|gitlab\.com|behance\.net|dribbble\.com|twitter\.com|x\.com)\/[^\s|]+/gi
const MD_LINK_RE = /\[([^\]]+)\]\([^)]+\)/g

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
const DATE_POINT = `(?:${MONTH}\\.?,?\\s+\\d{4}|\\d{1,2}[/.]\\d{4}|\\d{4})`
const DATE_END = `(?:${DATE_POINT}|present|current|now|ongoing|today)`
const DATE_SEPARATOR = '(?:\\s*[-–—?]\\s*|\\s+(?:to|until|through)\\s+)'
const DATE_RANGE_RE = new RegExp(`(${DATE_POINT})${DATE_SEPARATOR}(${DATE_END})`, 'i')

const ROLE_TITLE_RE =
  /\b(developer|designer|engineer|analyst|manager|specialist|coordinator|teacher|tutor|intern|assistant|consultant|officer|scientist|architect|student|graduate|technician|administrator|representative|associate|director|lead|writer|editor|marketer|accountant|nurse|researcher|programmer|freelancer)\b/i

const DEGREE_RE =
  /\b(bachelor|master|doctorate|ph\.?\s?d|mba|bsc|b\.sc|ba|b\.a|bed|b\.ed|beng|b\.eng|msc|m\.sc|ma|m\.a|med|m\.ed|associate|diploma|degree|high school|secondary school|general english|certificate|foundation|baccalaureate)\b/i

const LEVEL_WORDS =
  /\b(native|fluent|elementary|basic|beginner|intermediate|advanced|proficient|professional|conversational|bilingual|expert|mother tongue|working)\b/i

const COMPANY_SUFFIX_RE = /^(?:ltd|limited|inc|incorporated|llc|plc|co|corp|corporation|company|gmbh|pte|group)\.?$/i

function cleanInline(value: string): string {
  return value
    .replace(MD_LINK_RE, '$1')
    .replace(URL_RE, ' ')
    .replace(SOCIAL_RE, ' ')
    .replace(/mailto:/gi, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanItem(value: string): string {
  return cleanInline(value)
    .replace(/^[\s,;:•·|–—-]+|[\s,;:•·|–—-]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeInputLines(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0)
}

function stripBullet(line: string): { bullet: boolean; text: string } {
  const match = line.match(BULLET_RE)
  if (match) return { bullet: true, text: line.slice(match[0].length).trim() }
  return { bullet: false, text: line.trim() }
}

function extractPhone(line: string): { raw: string; phone: string } | null {
  let best: { raw: string; phone: string; score: number } | null = null
  for (const match of line.matchAll(/\+?\d[\d\s().-]{5,}\d/g)) {
    const raw = match[0]
    const digits = raw.replace(/\D/g, '')
    if (digits.length < 7 || digits.length > 15) continue
    let score = 0
    if (raw.trim().startsWith('+')) score += 3
    if (/[()]/.test(raw)) score += 1
    if (/[\s-]/.test(raw.trim().slice(1))) score += 1
    if (!best || score > best.score) {
      best = { raw, phone: raw.replace(/\s+/g, ' ').trim(), score }
    }
  }
  return best ? { raw: best.raw, phone: best.phone } : null
}

function looksLikeLocation(piece: string): boolean {
  if (piece.length > 160) return false
  if (ROLE_TITLE_RE.test(piece)) return false
  if (/[@/]|https?:|www\./i.test(piece)) return false
  if (/^remote$/i.test(piece)) return true
  const parts = piece.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2 || parts.length > 6) return false
  return parts.every(
    (part) => part.split(/\s+/).length <= 5 && /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'#-]*$/u.test(part),
  )
}

/** Header fields that are personal metadata rather than a headline or location. */
const HEADER_METADATA_RE =
  /^(nationality|citizenship|date of birth|dob|place of birth|gender|sex|marital status|visa status|driving licen[cs]e)\b/i

interface ParsedHeader {
  name: string
  headline: string
  email: string
  phone: string
  location: string
}

function parseHeader(lines: string[]): ParsedHeader {
  let email = ''
  let phone = ''
  const pieces: string[] = []

  for (const raw of lines) {
    let line = raw.replace(MD_LINK_RE, '$1').replace(URL_RE, ' ').replace(SOCIAL_RE, ' ')
    const emailMatch = line.match(EMAIL_RE)
    if (emailMatch) {
      if (!email) email = emailMatch[0]
      line = line.replace(new RegExp(EMAIL_RE.source, 'gi'), ' ')
    }
    const phoneMatch = extractPhone(line)
    if (phoneMatch) {
      if (!phone) phone = phoneMatch.phone
      line = line.replace(phoneMatch.raw, ' ')
    }
    for (const piece of line.split(/\s*[|•·\t]\s*|\s+[—–]\s+/)) {
      const cleaned = piece
        .replace(/\s+/g, ' ')
        .replace(/^[\s,;–—-]+|[\s,;–—-]+$/g, '')
        .trim()
      if (!cleaned) continue
      if (/^(?:curriculum vitae|resume|résumé|cv)$/i.test(cleaned)) continue
      pieces.push(cleaned)
    }
  }

  let name = ''
  let headline = ''
  let location = ''
  const remaining: string[] = []

  for (const piece of pieces) {
    if (HEADER_METADATA_RE.test(piece)) continue
    if (!name && !ROLE_TITLE_RE.test(piece) && piece.length <= 80) {
      name = piece
      continue
    }
    if (!headline && ROLE_TITLE_RE.test(piece) && piece.length <= 100) {
      headline = piece
      continue
    }
    if (!location && looksLikeLocation(piece)) {
      location = piece
      continue
    }
    remaining.push(piece)
  }
  if (!headline && remaining.length > 0) headline = remaining.shift() ?? ''
  if (!location && remaining.length > 0) location = remaining.shift() ?? ''

  return { name: name.slice(0, 100), headline: headline.slice(0, 140), email: email.slice(0, 120), phone: phone.slice(0, 40), location: location.slice(0, 100) }
}

function splitItems(text: string): string[] {
  const items: string[] = []
  let depth = 0
  let current = ''
  for (const char of text) {
    if (char === '(') depth += 1
    if (char === ')') depth = Math.max(0, depth - 1)
    if (depth === 0 && /[,;•·|]/.test(char)) {
      items.push(current)
      current = ''
    } else {
      current += char
    }
  }
  items.push(current)
  return items.map(cleanItem).filter(Boolean)
}

function slugify(value: string, fallback: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || fallback
}

function parseSkills(lines: string[]): CvSkillGroup[] {
  const groups: { label: string; items: string[] }[] = []
  const flat: string[] = []

  const addGroup = (label: string, items: string[]) => {
    const cleanLabel = cleanItem(label).replace(/[:：]+$/, '').trim() || 'Skills'
    const key = cleanLabel.toLowerCase()
    let group = groups.find((item) => item.label.toLowerCase() === key)
    if (!group) {
      group = { label: cleanLabel.slice(0, 60), items: [] }
      groups.push(group)
    }
    for (const raw of items) {
      const item = cleanItem(raw)
      if (!item || item.length > MAX_ITEM_LENGTH) continue
      if (group.items.length >= 40) break
      if (!group.items.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
        group.items.push(item)
      }
    }
  }

  for (const rawLine of lines) {
    const line = cleanInline(stripBullet(rawLine).text)
    if (!line) continue
    const pipeParts = line.split(/\s*\|\s*/).filter(Boolean)
    const parts = pipeParts.length > 1 && pipeParts.every((part) => /[:：]/.test(part)) ? pipeParts : [line]
    for (const part of parts) {
      const labeled = part.match(/^([^:：]{1,40})[:：]\s*(.+)$/)
      if (labeled && !/[,;]/.test(labeled[1])) {
        addGroup(labeled[1], splitItems(labeled[2]))
        continue
      }
      const dashLabeled = part.match(/^([^—–]{1,32}?)\s+[—–]\s+(.+)$/)
      if (dashLabeled && dashLabeled[1].split(/\s+/).length <= 4 && !/[,;:：]/.test(dashLabeled[1])) {
        addGroup(dashLabeled[1], splitItems(dashLabeled[2]))
        continue
      }
      flat.push(...splitItems(part))
    }
  }

  if (flat.length > 0) addGroup('Skills', flat)

  const usedIds = new Set<string>()
  return groups
    .filter((group) => group.items.length > 0)
    .map((group, index) => {
      let id = slugify(group.label, `group-${index + 1}`)
      while (usedIds.has(id)) id = `${id}-${index + 1}`
      usedIds.add(id)
      return { id, label: group.label, items: group.items }
    })
}

function splitCompanyLocation(text: string): { company: string; location: string } {
  const clean = text.trim().replace(/^[,\s]+|[,\s]+$/g, '')
  if (!clean) return { company: '', location: '' }
  const parts = clean.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length <= 1) return { company: clean, location: '' }
  if (COMPANY_SUFFIX_RE.test(parts[parts.length - 1])) return { company: clean, location: '' }
  let splitIndex = 1
  while (splitIndex < parts.length - 1 && COMPANY_SUFFIX_RE.test(parts[splitIndex])) splitIndex += 1
  return {
    company: parts.slice(0, splitIndex).join(', ').slice(0, 100),
    location: parts.slice(splitIndex).join(', ').slice(0, 100),
  }
}

function parseHeaderParts(text: string): { title: string; company: string; location: string } {
  const parts = text
    .split(/\s*\|\s*|\s+[—–]\s+|\s+-\s+|\s+at\s+/i)
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length === 0) return { title: '', company: '', location: '' }
  if (parts.length === 1) return { title: parts[0].slice(0, 140), company: '', location: '' }
  const rest = parts.slice(1).join(', ')
  const { company, location } = splitCompanyLocation(rest)
  return { title: parts[0].slice(0, 140), company, location }
}

/** Parses a "Company | Location" or "Company, Location" line that follows a title. */
function parseCompanyLine(text: string): { company: string; location: string } {
  const parts = text
    .split(/\s*\|\s*|\s+[—–]\s+|\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    return {
      company: parts[0].slice(0, 100),
      location: parts.slice(1).join(', ').slice(0, 100),
    }
  }
  return splitCompanyLocation(text)
}

function normalizeDates(raw: string): string {
  return raw.replace(/\s+/g, ' ').replace(/\s*[-–—?]\s*/g, ' – ').trim()
}

function parseExperience(lines: string[]): CvExperienceEntry[] {
  interface JobDraft {
    title: string
    company: string
    location: string
    dates: string
    bullets: string[]
  }
  const jobs: JobDraft[] = []
  let current: JobDraft | null = null
  const startJob = (): JobDraft => {
    const job: JobDraft = { title: '', company: '', location: '', dates: '', bullets: [] }
    jobs.push(job)
    return job
  }

  for (const raw of lines) {
    const { bullet, text } = stripBullet(raw)
    const line = cleanInline(text)
    if (!line) continue

    if (bullet) {
      if (!current) current = startJob()
      current.bullets.push(line)
      continue
    }

    const dateMatch = line.match(DATE_RANGE_RE)
    if (dateMatch) {
      const dates = normalizeDates(dateMatch[0])
      const rest = line
        .replace(dateMatch[0], ' ')
        .replace(/^[\s|,;:()–—-]+|[\s|,;:()–—-]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim()
      if (!current) current = startJob()
      if (current.dates && (rest || current.bullets.length > 0)) current = startJob()
      if (!current.dates) current.dates = dates
      if (rest) {
        if (!current.title) {
          const parts = parseHeaderParts(rest)
          current.title = parts.title || rest.slice(0, 140)
          if (parts.company && !current.company) current.company = parts.company
          if (parts.location && !current.location) current.location = parts.location
        } else if (!current.company) {
          const result = parseCompanyLine(rest)
          current.company = result.company
          if (result.location && !current.location) current.location = result.location
        } else if (!current.location) {
          current.location = rest.slice(0, 100)
        }
      }
      continue
    }

    if (current && current.bullets.length > 0) {
      // Wrapped bullet text usually continues in lowercase; otherwise treat the
      // line as the header of the next role.
      if (/^[a-z(]/.test(line)) {
        const last = current.bullets.length - 1
        current.bullets[last] = `${current.bullets[last]} ${line}`.replace(/\s+/g, ' ').trim()
        continue
      }
      current = startJob()
    } else if (!current) {
      current = startJob()
    }

    if (!current.title) {
      const parts = parseHeaderParts(line)
      current.title = parts.title || line.slice(0, 140)
      if (parts.company) current.company = parts.company
      if (parts.location) current.location = parts.location
    } else if (!current.company) {
      const result = parseCompanyLine(line)
      current.company = result.company
      if (result.location) current.location = result.location
    } else if (!current.location) {
      current.location = line.slice(0, 100)
    } else {
      current.bullets.push(line)
    }
  }

  const entries: CvExperienceEntry[] = []
  for (const job of jobs) {
    const bullets: string[] = []
    for (const bullet of job.bullets) {
      const cleaned = cleanItem(bullet).slice(0, MAX_BULLET_LENGTH)
      if (cleaned && !bullets.some((existing) => existing.toLowerCase() === cleaned.toLowerCase())) {
        bullets.push(cleaned)
      }
    }
    if (!job.title && bullets.length === 0) continue
    entries.push({
      title: (job.title || 'Experience').slice(0, 140),
      company: job.company.slice(0, 100),
      location: job.location.slice(0, 100),
      dates: job.dates.slice(0, 60),
      bullets: bullets.slice(0, 20),
    })
    if (entries.length >= 12) break
  }

  if (entries.length === 0) {
    const fallback = lines
      .map((raw) => cleanItem(stripBullet(raw).text).slice(0, MAX_BULLET_LENGTH))
      .filter(Boolean)
    if (fallback.length > 0) {
      return [
        { title: 'Experience', company: '', location: '', dates: '', bullets: fallback.slice(0, 20) },
      ]
    }
  }
  return entries
}

function splitDash(text: string): string[] {
  return text
    .split(/\s+[—–|]\s+|\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

function buildEducationEntry(first: string, extras: string[]): CvEducationEntry {
  const firstParts = splitDash(first)
  let qualification = first
  let institution = ''
  let detail = ''
  const remaining = [...extras]

  if (firstParts.length >= 2) {
    const degreeIndex = firstParts.findIndex((part) => DEGREE_RE.test(part))
    const index = degreeIndex >= 0 ? degreeIndex : 0
    qualification = firstParts[index]
    const others = firstParts.filter((_, position) => position !== index)
    institution = others.shift() ?? ''
    if (others.length > 0) detail = others.join(' — ')
  }

  if (!institution && remaining.length > 0) {
    const next = splitDash(remaining.shift()!)
    institution = next[0] ?? ''
    if (next.length > 1) detail = next.slice(1).join(' — ')
  }
  if (remaining.length > 0) {
    detail = [detail, ...remaining].filter(Boolean).join(' — ')
  }
  if (institution && !detail) {
    const yearMatch = institution.match(
      /^(.*?)[,\s]+((?:19|20)\d{2}(?:\s*[–—-]\s*(?:(?:19|20)?\d{2}|present))?)$/i,
    )
    if (yearMatch) {
      institution = yearMatch[1].replace(/[,\s]+$/, '')
      detail = yearMatch[2].trim()
    }
  }

  return {
    qualification: cleanItem(qualification).slice(0, 160),
    institution: cleanItem(institution).slice(0, 160),
    detail: cleanItem(detail).slice(0, 160),
  }
}

function parseEducation(lines: string[]): CvEducationEntry[] {
  const entries: CvEducationEntry[] = []
  let current: { first: string; extras: string[] } | null = null
  const push = () => {
    if (!current) return
    const entry = buildEducationEntry(current.first, current.extras)
    if (entry.qualification) entries.push(entry)
    current = null
  }
  for (const raw of lines) {
    const line = cleanInline(stripBullet(raw).text)
    if (!line) continue
    if (!current) {
      current = { first: line, extras: [] }
    } else if (DEGREE_RE.test(line) || current.extras.length >= 2) {
      push()
      current = { first: line, extras: [] }
    } else {
      current.extras.push(line)
    }
  }
  push()
  return entries.slice(0, 10)
}

function parseLanguages(lines: string[]): CvLanguageEntry[] {
  const entries: CvLanguageEntry[] = []
  const add = (language: string, level: string) => {
    const lang = cleanItem(language).replace(/[—–:：-]+$/, '').trim()
    const lvl = cleanItem(level).replace(/^[—–:：-]+/, '').replace(/[()]/g, '').trim()
    if (!lang || lang.length > 60) return
    if (entries.length >= 12) return
    if (entries.some((entry) => entry.language.toLowerCase() === lang.toLowerCase())) return
    entries.push({ language: lang, level: lvl.slice(0, 40) })
  }

  for (const raw of lines) {
    const line = cleanInline(stripBullet(raw).text)
    if (!line) continue
    for (const segment of line.split(/\s*[|;•·]\s*/).filter(Boolean)) {
      let pending = ''
      for (const part of segment.split(/\s*,\s*/).filter(Boolean)) {
        const parenthesised = part.match(/^(.+?)\s*\(([^)]+)\)\s*$/)
        if (parenthesised) {
          if (pending) {
            add(pending, '')
            pending = ''
          }
          add(parenthesised[1], parenthesised[2])
          continue
        }
        const dashed = part.match(/^(.+?)\s*(?:[—–:]|\s-\s)\s*(.+)$/)
        if (dashed) {
          if (pending) {
            add(pending, '')
            pending = ''
          }
          add(dashed[1], dashed[2])
          continue
        }
        if (LEVEL_WORDS.test(part) && part.split(/\s+/).length <= 3) {
          if (pending) {
            add(pending, part)
            pending = ''
          } else if (entries.length > 0 && !entries[entries.length - 1].level) {
            entries[entries.length - 1].level = cleanItem(part).replace(/[()]/g, '').slice(0, 40)
          }
          continue
        }
        if (pending) add(pending, '')
        pending = part
      }
      if (pending) add(pending, '')
    }
  }
  return entries
}

function parseSimpleLines(lines: string[], limit: number, maxLength = 300): string[] {
  const out: string[] = []
  for (const raw of lines) {
    const text = cleanItem(stripBullet(raw).text).slice(0, maxLength)
    if (text && !out.some((existing) => existing.toLowerCase() === text.toLowerCase())) {
      out.push(text)
    }
    if (out.length >= limit) break
  }
  return out
}

function parseCvTextWithMeta(
  text: string,
  options: { fileName?: string; now?: string } = {},
): { document: CvDocument; sectionsDetected: number } {
  const lines = normalizeInputLines(text)
  const headerLines: string[] = []
  const sections: { kind: SectionKind; title: string; lines: string[] }[] = []
  let current: { kind: SectionKind; title: string; lines: string[] } | null = null

  for (const line of lines) {
    const heading = matchHeading(line)
    if (heading) {
      current = { kind: heading.kind, title: heading.title, lines: [] }
      sections.push(current)
      continue
    }
    if (current) current.lines.push(line)
    else headerLines.push(line)
  }

  const sectionsDetected = sections.length
  let parsedHeaderLines = headerLines
  if (sections.length === 0 && headerLines.length > 0) {
    // No standard headings: keep the first line(s) as the header and put the
    // rest into the summary so nothing the user uploaded is silently lost.
    const headerCount = Math.min(2, headerLines.length)
    parsedHeaderLines = headerLines.slice(0, headerCount)
    const rest = headerLines.slice(headerCount)
    if (rest.length > 0) {
      sections.push({ kind: 'summary', title: 'Summary', lines: rest })
    }
  }

  const header = parseHeader(parsedHeaderLines)
  const linesFor = (kind: SectionKind): string[] =>
    sections.filter((section) => section.kind === kind).flatMap((section) => section.lines)

  const summary = cleanInline(
    linesFor('summary')
      .map((line) => stripBullet(line).text)
      .join(' '),
  ).slice(0, MAX_SUMMARY_LENGTH)

  const extraSections: CvExtraSection[] = []
  for (const section of sections) {
    if (section.kind !== 'extra') continue
    let existing = extraSections.find((extra) => extra.title === section.title)
    if (!existing) {
      existing = { id: slugify(section.title, `section-${extraSections.length + 1}`), title: section.title, lines: [] }
      extraSections.push(existing)
    }
    for (const line of parseSimpleLines(section.lines, 30, MAX_BULLET_LENGTH)) {
      if (existing.lines.length >= 30) break
      if (!existing.lines.some((item) => item.toLowerCase() === line.toLowerCase())) {
        existing.lines.push(line)
      }
    }
  }

  const parsedSkills = parseSkills(linesFor('skills'))
  // A "Languages: ..." line inside the skills section belongs in Languages.
  const languageSkillGroups = parsedSkills.filter((group) => /^languages?(?:\s+skills)?$/i.test(group.label))
  const skillGroups = parsedSkills.filter((group) => !languageSkillGroups.includes(group))
  const languages = parseLanguages([
    ...linesFor('languages'),
    ...languageSkillGroups.flatMap((group) => group.items),
  ])

  return {
    document: {
      fileName: (options.fileName ?? 'Uploaded CV').slice(0, 160),
      uploadedAt: options.now ?? new Date().toISOString(),
      name: header.name,
      headline: header.headline,
      email: header.email,
      phone: header.phone,
      location: header.location,
      summary,
      skillGroups,
      development: parseSimpleLines(linesFor('development'), 12, 240),
      experience: parseExperience(linesFor('experience')),
      education: parseEducation(linesFor('education')),
      languages,
      extraSections: extraSections.filter((section) => section.lines.length > 0),
    },
    sectionsDetected,
  }
}

/** Parses plain CV text into a structured, link-free CvDocument. */
export function parseCvText(
  text: string,
  options: { fileName?: string; now?: string } = {},
): CvDocument {
  return parseCvTextWithMeta(text, options).document
}

/** Guesses the most relevant target role from the uploaded headline and summary. */
export function inferCvRole(document: Pick<CvDocument, 'headline' | 'summary'>): CvRoleId {
  const headline = document.headline.toLowerCase()
  if (/\b(qa|quality assurance|test|testing|tester)\b/.test(headline)) return 'qa'
  if (/accessib/.test(headline)) return 'accessibility'
  if (/\bdesigner\b/.test(headline)) return 'ux'
  if (
    /\bux\b|\bui\/ux\b|user experience/.test(headline) &&
    !/front[-\s]?end|web developer|full[-\s]?stack/.test(headline)
  ) {
    return 'ux'
  }
  if (/front[-\s]?end|web developer|full[-\s]?stack|react developer|software developer/.test(headline)) {
    return 'frontend'
  }
  if (/\bux\b|\bui\/ux\b|user experience|product design/.test(headline)) return 'ux'

  const summary = document.summary.toLowerCase()
  const ranked = CV_ROLE_LIST.map((role, index) => ({
    id: role.id,
    index,
    score:
      countKeywordHits(headline, ROLE_KEYWORDS[role.id]) * 3 +
      countKeywordHits(summary, ROLE_KEYWORDS[role.id]),
  })).sort((a, b) => b.score - a.score || a.index - b.index)
  return ranked[0] && ranked[0].score > 0 ? ranked[0].id : 'frontend'
}

/** Reads and parses an uploaded CV file. Throws CvImportError with a user-facing message. */
export async function importCvFile(file: File, now: Date = new Date()): Promise<CvImportResult> {
  const text = await extractTextFromCvFile(file)
  const { document, sectionsDetected } = parseCvTextWithMeta(text, {
    fileName: file.name || 'Uploaded CV',
    now: now.toISOString(),
  })
  return { document, role: inferCvRole(document), sectionsDetected }
}
