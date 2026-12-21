import { describe, expect, it } from 'vitest'
import { RESOURCES } from './resources'
import { QUESTIONS, QUESTION_BY_ID } from './questions'
import { DIFFICULTY_LABELS, TOPICS, TOPIC_BY_ID, TOPIC_IDS } from './topics'
import type { Difficulty, TopicId } from '../types'

const EXPECTED_TOPIC_COUNTS: Record<TopicId, number> = {
  html: 7,
  css: 9,
  javascript: 10,
  react: 8,
  git: 5,
  accessibility: 8,
  ux: 9,
  performance: 6,
  testing: 6,
  security: 4,
  workplace: 6,
  hospitality: 10,
}

describe('topic metadata', () => {
  it('defines 12 topics with complete copy and phrases', () => {
    expect(TOPICS).toHaveLength(12)
    expect(TOPIC_IDS).toEqual(TOPICS.map((topic) => topic.id))
    expect(Object.keys(TOPIC_BY_ID)).toHaveLength(12)
    for (const topic of TOPICS) {
      expect(topic.name.length).toBeGreaterThan(2)
      expect(topic.shortName.length).toBeGreaterThan(1)
      expect(topic.blurb.length).toBeGreaterThan(20)
      expect(topic.strength.length).toBeGreaterThan(3)
      expect(topic.developing.length).toBeGreaterThan(6)
      expect(TOPIC_BY_ID[topic.id]).toBe(topic)
    }
    expect(Object.keys(DIFFICULTY_LABELS)).toEqual(['foundation', 'intermediate', 'advanced'])
  })
})

describe('question bank', () => {
  it('contains exactly 88 questions spread across all 12 topics', () => {
    expect(QUESTIONS).toHaveLength(88)
    for (const topic of TOPICS) {
      const count = QUESTIONS.filter((question) => question.topic === topic.id).length
      expect(count, `${topic.id} count`).toBe(EXPECTED_TOPIC_COUNTS[topic.id])
      expect(count).toBeGreaterThan(0)
    }
    const counted = Object.values(EXPECTED_TOPIC_COUNTS).reduce((sum, count) => sum + count, 0)
    expect(counted).toBe(88)
  })

  it('has unique, stable ids and unique prompts', () => {
    const ids = QUESTIONS.map((question) => question.id)
    expect(new Set(ids).size).toBe(88)
    expect(Object.keys(QUESTION_BY_ID)).toHaveLength(88)
    const prompts = QUESTIONS.map((question) => question.prompt.trim().toLowerCase())
    expect(new Set(prompts).size).toBe(88)
    for (const question of QUESTIONS) {
      expect(QUESTION_BY_ID[question.id]).toBe(question)
    }
  })

  it('has well-formed options and correct answers', () => {
    for (const question of QUESTIONS) {
      expect(question.prompt.trim().length, question.id).toBeGreaterThan(10)
      expect(question.explanation.trim().length, question.id).toBeGreaterThan(30)
      expect(question.options.length, question.id).toBeGreaterThanOrEqual(2)
      expect(question.options.length, question.id).toBeLessThanOrEqual(5)

      const optionIds = question.options.map((option) => option.id)
      expect(new Set(optionIds).size, question.id).toBe(optionIds.length)
      for (const option of question.options) {
        expect(option.text.trim().length, `${question.id} option`).toBeGreaterThan(0)
      }

      expect(question.correct.length, question.id).toBeGreaterThan(0)
      expect(new Set(question.correct).size, question.id).toBe(question.correct.length)
      for (const id of question.correct) {
        expect(optionIds, question.id).toContain(id)
      }
      if (question.type === 'multiple') {
        expect(question.correct.length, question.id).toBeGreaterThan(1)
      } else {
        expect(question.correct.length, question.id).toBe(1)
      }
    }
  })

  it('covers single choice, true/false and at least one multi-select question', () => {
    const types = new Set(QUESTIONS.map((question) => question.type))
    expect(types).toEqual(new Set(['single', 'multiple', 'boolean']))
    expect(QUESTIONS.filter((question) => question.type === 'multiple')).toHaveLength(2)
    expect(QUESTIONS.filter((question) => question.type === 'boolean')).toHaveLength(3)
    for (const question of QUESTIONS.filter((item) => item.type === 'boolean')) {
      expect(question.options.map((option) => option.text)).toEqual(['True', 'False'])
    }
  })

  it('uses all three difficulty levels with labels', () => {
    const counts: Record<Difficulty, number> = { foundation: 0, intermediate: 0, advanced: 0 }
    for (const question of QUESTIONS) counts[question.difficulty] += 1
    expect(counts.foundation).toBe(38)
    expect(counts.intermediate).toBe(45)
    expect(counts.advanced).toBe(5)
    expect(Object.keys(counts)).toEqual(Object.keys(DIFFICULTY_LABELS))
  })

  it('includes code samples and a reference for every question', () => {
    const withCode = QUESTIONS.filter((question) => question.code)
    expect(withCode.length).toBeGreaterThanOrEqual(5)
    for (const question of withCode) {
      expect(question.code!.trim().length).toBeGreaterThan(5)
      expect(question.codeLanguage ?? 'js').toBeTruthy()
    }
    for (const question of QUESTIONS) {
      expect(question.reference, question.id).toBeDefined()
      expect(question.reference!.label.trim().length, question.id).toBeGreaterThan(3)
      const url = new URL(question.reference!.url)
      expect(url.protocol, question.id).toBe('https:')
      expect(url.hostname.length, question.id).toBeGreaterThan(3)
    }
  })
})

describe('resources', () => {
  it('gives every topic a practice idea and at least one https resource', () => {
    for (const topic of TOPICS) {
      const entry = RESOURCES[topic.id]
      expect(entry, topic.id).toBeDefined()
      expect(entry.idea.length, topic.id).toBeGreaterThan(40)
      expect(entry.resources.length, topic.id).toBeGreaterThanOrEqual(2)
      for (const resource of entry.resources) {
        expect(resource.title.length).toBeGreaterThan(5)
        expect(['Read', 'Reference', 'Practice', 'Interactive']).toContain(resource.kind)
        const url = new URL(resource.url)
        expect(url.protocol, resource.url).toBe('https:')
      }
      const urls = entry.resources.map((resource) => resource.url)
      expect(new Set(urls).size, topic.id).toBe(urls.length)
    }
    expect(Object.keys(RESOURCES)).toHaveLength(TOPIC_IDS.length)
  })
})
