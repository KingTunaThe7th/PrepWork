import type { CvTemplateId } from '../types'

/** Word-export styling for a template (colours are hex without '#', sizes in half-points). */
export interface CvTemplateDocxStyle {
  nameFont: string
  headingFont: string
  bodyFont: string
  ink: string
  muted: string
  accent: string
  nameColor: string
  headingColor: string
  rule: string
  nameSize: number
  headlineSize: number
  bodySize: number
  sectionSize: number
  metaSize: number
  marginTwip: number
  sectionBefore: number
  paragraphAfter: number
  bulletAfter: number
  lineSpacing: number
  centered: boolean
  uppercaseName: boolean
  uppercaseHeadline: boolean
  italicDates: boolean
}

export interface CvTemplate {
  id: CvTemplateId
  name: string
  tagline: string
  description: string
  /** Colours used for the small picker thumbnail. */
  swatch: { paper: string; ink: string; accent: string }
  docx: CvTemplateDocxStyle
}

/**
 * Built-in, free CV styles. Templates change typography, spacing, and accent
 * colour only — every template keeps the same single-column, ATS-friendly
 * structure and never changes the CV's wording or facts.
 */
export const CV_TEMPLATES: CvTemplate[] = [
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Centred serif, navy rules',
    description:
      'A traditional centred header in serif type with navy rules. A safe choice for formal and ATS-heavy applications.',
    swatch: { paper: '#fffdf8', ink: '#1b1b1b', accent: '#1f3a5f' },
    docx: {
      nameFont: 'Georgia',
      headingFont: 'Georgia',
      bodyFont: 'Georgia',
      ink: '1B1B1B',
      muted: '4A4A4A',
      accent: '1F3A5F',
      nameColor: '1F3A5F',
      headingColor: '1F3A5F',
      rule: '1F3A5F',
      nameSize: 40,
      headlineSize: 20,
      bodySize: 19,
      sectionSize: 18,
      metaSize: 17,
      marginTwip: 880,
      sectionBefore: 200,
      paragraphAfter: 50,
      bulletAfter: 35,
      lineSpacing: 250,
      centered: true,
      uppercaseName: true,
      uppercaseHeadline: true,
      italicDates: false,
    },
  },
  {
    id: 'modern',
    name: 'Modern',
    tagline: 'Bold sans, coral accent',
    description:
      'A confident left-aligned sans layout with a coral top rule and strong dates. Great for product and tech teams.',
    swatch: { paper: '#fffefb', ink: '#1b1815', accent: '#b93c14' },
    docx: {
      nameFont: 'Calibri',
      headingFont: 'Calibri',
      bodyFont: 'Calibri',
      ink: '1B1815',
      muted: '575047',
      accent: 'B93C14',
      nameColor: '1B1815',
      headingColor: 'B93C14',
      rule: 'E6D8C7',
      nameSize: 46,
      headlineSize: 21,
      bodySize: 20,
      sectionSize: 19,
      metaSize: 17,
      marginTwip: 820,
      sectionBefore: 200,
      paragraphAfter: 60,
      bulletAfter: 35,
      lineSpacing: 260,
      centered: false,
      uppercaseName: false,
      uppercaseHeadline: false,
      italicDates: false,
    },
  },
  {
    id: 'editorial',
    name: 'Editorial',
    tagline: 'Serif display, warm ink',
    description:
      'A magazine-style serif name with warm terracotta accents and underlined section headings.',
    swatch: { paper: '#fffdf8', ink: '#1b1815', accent: '#9a3412' },
    docx: {
      nameFont: 'Georgia',
      headingFont: 'Arial',
      bodyFont: 'Arial',
      ink: '1A1A1A',
      muted: '4B5563',
      accent: '9A3412',
      nameColor: '1B1815',
      headingColor: '1A1A1A',
      rule: 'B8B2A7',
      nameSize: 42,
      headlineSize: 21,
      bodySize: 20,
      sectionSize: 19,
      metaSize: 17,
      marginTwip: 820,
      sectionBefore: 200,
      paragraphAfter: 50,
      bulletAfter: 35,
      lineSpacing: 260,
      centered: false,
      uppercaseName: false,
      uppercaseHeadline: false,
      italicDates: true,
    },
  },
  {
    id: 'compact',
    name: 'Compact',
    tagline: 'Dense teal, fits more',
    description:
      'Tighter spacing and smaller type in deep teal so long careers stay on one page.',
    swatch: { paper: '#fffefb', ink: '#1b1815', accent: '#0f6f68' },
    docx: {
      nameFont: 'Arial',
      headingFont: 'Arial',
      bodyFont: 'Arial',
      ink: '1B1815',
      muted: '4F4A43',
      accent: '0F6F68',
      nameColor: '0D3F3B',
      headingColor: '0F6F68',
      rule: 'CFE5E2',
      nameSize: 36,
      headlineSize: 18,
      bodySize: 18,
      sectionSize: 17,
      metaSize: 16,
      marginTwip: 620,
      sectionBefore: 130,
      paragraphAfter: 35,
      bulletAfter: 15,
      lineSpacing: 230,
      centered: false,
      uppercaseName: false,
      uppercaseHeadline: false,
      italicDates: false,
    },
  },
]

export const DEFAULT_CV_TEMPLATE: CvTemplateId = 'classic'

export const CV_TEMPLATE_IDS: CvTemplateId[] = CV_TEMPLATES.map((template) => template.id)

export const CV_TEMPLATE_BY_ID = Object.fromEntries(
  CV_TEMPLATES.map((template) => [template.id, template]),
) as Record<CvTemplateId, CvTemplate>

/** Resolves any stored value to a known template, falling back to the default. */
export function getCvTemplate(id: CvTemplateId | string | null | undefined): CvTemplate {
  if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(CV_TEMPLATE_BY_ID, id)) {
    return CV_TEMPLATE_BY_ID[id as CvTemplateId]
  }
  return CV_TEMPLATE_BY_ID[DEFAULT_CV_TEMPLATE]
}
