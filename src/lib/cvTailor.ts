import {
  CV_ROLES,
  CV_TOPIC_IDS,
  ROLE_KEYWORDS,
  TOPIC_KEYWORDS,
  countKeywordHits,
} from '../data/cv'
import { getCvTemplate } from '../data/cvTemplates'
import { TOPIC_BY_ID } from '../data/topics'
import type {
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
  TopicId,
} from '../types'

export interface TailoredCv {
  roleId: CvRoleId
  roleLabel: string
  fileLabel: string
  template: CvTemplateId
  name: string
  /** Optional headline from the user's own CV; never the target role. */
  headline: string
  email: string
  location: string
  phone: string
  summary: string
  skillGroups: CvSkillGroup[]
  development: string[]
  experience: CvExperienceEntry[]
  education: CvEducationEntry[]
  languages: CvLanguageEntry[]
  extraSections: CvExtraSection[]
}

export interface CvTailoring {
  cv: TailoredCv
  /** Human-readable notes explaining what the result changed and what it did not. */
  rationale: string[]
  strongest: TopicId[]
  weak: TopicId[]
  /** Weak topics that were actually written into the CV (empty when the switch is off). */
  developingTopics: TopicId[]
  usedAttemptId: string | null
}

export interface TailorCvInput {
  profile: CvProfile
  /** The CV the user uploaded. Without one there is nothing to tailor. */
  document: CvDocument | null
  attempt?: Attempt | null
}

export function formatList(items: string[]): string {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`
}

function validCvTopic(topic: TopicId): boolean {
  return CV_TOPIC_IDS.includes(topic)
}

/** Topics at 60% or above in the latest result, strongest first. */
export function getStrongestCvTopics(attempt: Attempt | null | undefined, limit = 2): TopicId[] {
  if (!attempt) return []
  return attempt.topics
    .filter((score) => score.total > 0 && score.percent >= 60 && validCvTopic(score.topic))
    .sort(
      (a, b) =>
        b.percent - a.percent ||
        b.total - a.total ||
        CV_TOPIC_IDS.indexOf(a.topic) - CV_TOPIC_IDS.indexOf(b.topic),
    )
    .slice(0, limit)
    .map((score) => score.topic)
}

/** CV-relevant topics under 60% in the latest result, weakest first. */
export function getWeakCvTopics(attempt: Attempt | null | undefined, limit = 3): TopicId[] {
  if (!attempt) return []
  return attempt.topics
    .filter((score) => score.total > 0 && score.percent < 60 && validCvTopic(score.topic))
    .sort(
      (a, b) =>
        a.percent - b.percent ||
        b.total - a.total ||
        CV_TOPIC_IDS.indexOf(a.topic) - CV_TOPIC_IDS.indexOf(b.topic),
    )
    .slice(0, limit)
    .map((score) => score.topic)
}

function attemptScores(attempt: Attempt | null | undefined): Map<TopicId, number> {
  const scores = new Map<TopicId, number>()
  for (const score of attempt?.topics ?? []) {
    if (score.total > 0) scores.set(score.topic, score.percent)
  }
  return scores
}

/** Highest quiz score among the topics mentioned by a line, or -1 if none is assessed. */
function bestAssessedTopicScore(text: string, scores: Map<TopicId, number>): number {
  let best = -1
  for (const topic of CV_TOPIC_IDS) {
    if (countKeywordHits(text, TOPIC_KEYWORDS[topic]) === 0) continue
    const score = scores.get(topic)
    if (score !== undefined) best = Math.max(best, score)
  }
  return best
}

/**
 * Reorders items inside each skill group so the ones matching stronger assessed
 * topics lead, then orders groups by relevance to the target role.
 */
function tailorSkillGroups(
  groups: CvSkillGroup[],
  roleId: CvRoleId,
  scores: Map<TopicId, number>,
  hasScores: boolean,
): CvSkillGroup[] {
  const keywords = ROLE_KEYWORDS[roleId]
  const prepared = groups
    .map((group, groupIndex) => {
      const items = group.items.map((item, index) => ({
        item,
        index,
        score: hasScores ? bestAssessedTopicScore(item, scores) : -1,
      }))
      if (hasScores) {
        items.sort((a, b) => b.score - a.score || a.index - b.index)
      }
      const orderedItems = items.map(({ item }) => item)
      return {
        group: { id: group.id, label: group.label, items: orderedItems },
        groupIndex,
        roleScore: countKeywordHits(`${group.label} ${orderedItems.join(' ')}`, keywords),
      }
    })
    .filter(({ group }) => group.items.length > 0)

  prepared.sort((a, b) => b.roleScore - a.roleScore || a.groupIndex - b.groupIndex)
  return prepared.map(({ group }) => group)
}

/**
 * Reorders bullets inside each role so those closest to the target role and
 * the strongest assessed topics lead. No bullet is removed or reworded.
 */
function tailorExperience(
  experience: CvExperienceEntry[],
  roleId: CvRoleId,
  strongest: TopicId[],
): CvExperienceEntry[] {
  const roleKeywords = ROLE_KEYWORDS[roleId]
  const strongKeywords = strongest.flatMap((topic) => TOPIC_KEYWORDS[topic])
  return experience.map((job) => {
    const scored = job.bullets.map((bullet, index) => ({
      bullet,
      index,
      score:
        countKeywordHits(bullet, roleKeywords) * 2 +
        (strongKeywords.length > 0 ? countKeywordHits(bullet, strongKeywords) * 3 : 0),
    }))
    scored.sort((a, b) => b.score - a.score || a.index - b.index)
    return {
      ...job,
      bullets: scored.map(({ bullet }) => bullet),
    }
  })
}

/**
 * Builds the tailored CV from the user's uploaded document. The target role
 * changes the headline, skill-group order, and experience emphasis; the latest
 * attempt changes the summary line, item ordering, and an opt-in developing
 * line. It never invents facts, adds contact details, or prints scores.
 * Returns null when no CV has been uploaded.
 */
export function buildTailoredCv({ profile, document, attempt }: TailorCvInput): CvTailoring | null {
  if (!document) return null

  const role = CV_ROLES[profile.targetRole]
  const template = getCvTemplate(profile.template)
  const strongest = getStrongestCvTopics(attempt, 2)
  const weak = getWeakCvTopics(attempt, 3)
  const developingTopics = profile.showDeveloping ? weak : []
  const scores = attemptScores(attempt)

  const summaryParts: string[] = []
  const uploadedSummary = document.summary.trim()
  if (uploadedSummary) summaryParts.push(uploadedSummary)
  if (strongest.length > 0) {
    const phrases = strongest.map((topic) => TOPIC_BY_ID[topic].strength)
    summaryParts.push(
      `${strongest.length === 1 ? 'Strongest area' : 'Strongest areas'}: ${formatList(phrases)}.`,
    )
  }

  const development = [...document.development]
  if (developingTopics.length > 0) {
    const phrases = developingTopics.map((topic) => TOPIC_BY_ID[topic].developing)
    development.push(`Currently strengthening: ${formatList(phrases)}.`)
  }

  const rationale: string[] = []
  const roleLine = `Target role: ${role.label}. Skill-group order and experience emphasis follow this role, and the role label is never printed on the CV.`
  if (!attempt) {
    rationale.push(
      roleLine,
      `Your CV content comes from the file “${document.fileName}” and stays in this browser.`,
      'Take a knowledge check and the summary, skill order, and optional “Currently strengthening” line will adapt to your result.',
      'Scores, percentages, and question counts never appear on the CV.',
    )
  } else {
    rationale.push(roleLine)
    if (strongest.length > 0) {
      const names = formatList(strongest.map((topic) => TOPIC_BY_ID[topic].shortName))
      rationale.push(
        `Summary highlights your strongest assessed areas (${names}) — topics scored at 60% or above in your latest result.`,
      )
    } else {
      rationale.push(
        'No assessed topic reached 60% in your latest result, so the summary does not claim a strength.',
      )
    }
    rationale.push(
      'Skills and experience bullets are reordered to lead with the closest match to your target role and latest result; nothing is removed or reworded.',
    )
    const weakNames = formatList(weak.map((topic) => TOPIC_BY_ID[topic].shortName))
    if (weak.length === 0) {
      rationale.push(
        'No assessed topic fell below 60%, so nothing was added to “Currently strengthening”.',
      )
    } else if (developingTopics.length > 0) {
      rationale.push(
        `“Currently strengthening” names ${weakNames} because you switched it on (topics below 60%).`,
      )
    } else {
      rationale.push(
        `“Currently strengthening” is off. Switch it on if you want the CV to name ${weakNames}.`,
      )
    }
    rationale.push('Scores, percentages, and question counts never appear on the CV.')
  }

  const cv: TailoredCv = {
    roleId: role.id,
    roleLabel: role.label,
    fileLabel: role.fileLabel,
    template: template.id,
    name: profile.name.trim() || document.name.trim() || 'Your Name',
    headline: profile.headline.trim(),
    email: profile.email.trim(),
    location: profile.location.trim(),
    phone: profile.phone.trim(),
    summary: summaryParts.join(' '),
    skillGroups: tailorSkillGroups(document.skillGroups, role.id, scores, scores.size > 0),
    development,
    experience: tailorExperience(document.experience, role.id, strongest),
    education: document.education.map((entry) => ({ ...entry })),
    languages: document.languages.map((entry) => ({ ...entry })),
    extraSections: document.extraSections.map((section) => ({ ...section, lines: [...section.lines] })),
  }

  return {
    cv,
    rationale,
    strongest,
    weak,
    developingTopics,
    usedAttemptId: attempt?.id ?? null,
  }
}
