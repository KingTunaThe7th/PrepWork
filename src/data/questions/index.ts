import type { Question } from '../../types'
import { DESIGN_QUESTIONS } from './design'
import { ENGINEERING_QUESTIONS } from './engineering'
import { FRONTEND_QUESTIONS } from './frontend'
import { HOSPITALITY_QUESTIONS } from './hospitality'
import { WORKPLACE_QUESTIONS } from './workplace'

export const QUESTIONS: Question[] = [
  ...FRONTEND_QUESTIONS,
  ...ENGINEERING_QUESTIONS,
  ...DESIGN_QUESTIONS,
  ...WORKPLACE_QUESTIONS,
  ...HOSPITALITY_QUESTIONS,
]

export const QUESTION_BY_ID = Object.fromEntries(
  QUESTIONS.map((question) => [question.id, question]),
) as Record<string, Question>
