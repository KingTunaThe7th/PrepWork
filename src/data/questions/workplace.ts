import type { Question } from '../../types'

export const WORKPLACE_QUESTIONS: Question[] = [
  {
    id: 'work-1',
    topic: 'workplace',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Two days before a deadline, you realise a feature was underestimated and testing will be tight. What is the best first step?',
    options: [
      { id: 'a', text: 'Work quietly in the evenings and hope it all works out before anyone notices' },
      { id: 'b', text: 'Tell your lead or project manager early with the current status, what is at risk, and realistic options and trade-offs' },
      { id: 'c', text: 'Skip testing so the deadline is technically met' },
      { id: 'd', text: 'Wait until the deadline passes and then explain that the estimate was wrong' },
    ],
    correct: ['b'],
    explanation:
      'Early, specific communication gives the team options: reduce scope, move the date, or add help. Bring the situation and possible paths rather than only the problem. Hiding risk usually costs more later, and skipping tests trades a schedule problem for a quality problem.',
    reference: { label: 'Atlassian — Agile estimation', url: 'https://www.atlassian.com/agile/project-management/estimation' },
  },
  {
    id: 'work-2',
    topic: 'workplace',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'In a design critique, a colleague says your layout “feels cluttered.” What is the most professional response?',
    options: [
      { id: 'a', text: 'Ask which elements create friction for the task, connect the feedback to user goals, and explore alternatives together' },
      { id: 'b', text: 'Defend the design immediately so you do not look uncertain' },
      { id: 'c', text: 'Ignore the comment because design feedback is purely subjective' },
      { id: 'd', text: 'Quietly redesign the entire page by yourself before the next meeting' },
    ],
    correct: ['a'],
    explanation:
      'Critique is about the work and the user’s goal, not your talent. Ask clarifying questions to turn a vague reaction into something testable, then weigh it with evidence. You can still disagree — with reasons — and you should bring the team along instead of redesigning in isolation.',
    reference: { label: 'NN/g — Design Critiques', url: 'https://www.nngroup.com/articles/design-critiques/' },
  },
  {
    id: 'work-3',
    topic: 'workplace',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A bug in production is causing some checkout payments to fail. What should the team do first?',
    options: [
      { id: 'a', text: 'Confirm impact and scope, alert the right owners, and consider a safe mitigation such as a rollback or feature flag while investigating' },
      { id: 'b', text: 'Start a full refactor of the payment module' },
      { id: 'c', text: 'Find who introduced the bug and call them out publicly' },
      { id: 'd', text: 'Wait for more user reports before taking any action' },
    ],
    correct: ['a'],
    explanation:
      'Stabilise first: stop further harm with the fastest safe mitigation, tell stakeholders what you know, then investigate and follow up with a blameless postmortem. Refactoring or assigning blame during an active incident slows recovery.',
    reference: { label: 'Google SRE — Postmortem culture', url: 'https://sre.google/sre-book/postmortem-culture/' },
  },
  {
    id: 'work-4',
    topic: 'workplace',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'You have been stuck on the same bug for two hours. What is the best next move?',
    options: [
      { id: 'a', text: 'Keep trying the same approach silently until it eventually works' },
      { id: 'b', text: 'Timebox the investigation, write down what you have tried and a minimal reproduction, then ask a teammate for a fresh perspective' },
      { id: 'c', text: 'Open unrelated pull requests so you look productive' },
      { id: 'd', text: 'Commit temporary console logs and move on to another feature' },
    ],
    correct: ['b'],
    explanation:
      'Asking for help is a strength when it comes with context. Preparing a minimal reproduction and listing what you already ruled out often reveals the answer, and it lets a colleague help without redoing all your work. Leaving debug code behind creates new problems.',
    reference: { label: 'Stack Overflow — Minimal reproducible example', url: 'https://stackoverflow.com/help/minimal-reproducible-example' },
  },
  {
    id: 'work-5',
    topic: 'workplace',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A client asks for a visual change that would make an interface very difficult to use for people with low vision. What is the best approach?',
    options: [
      { id: 'a', text: 'Understand the goal behind the request, explain the usability and accessibility trade-off, and propose accessible alternatives that still meet that goal' },
      { id: 'b', text: 'Build it exactly as requested and never mention the risk' },
      { id: 'c', text: 'Refuse flatly and say accessibility rules forbid any discussion' },
      { id: 'd', text: 'Build it as asked, then quietly change it later without telling them' },
    ],
    correct: ['a'],
    explanation:
      'Start with the problem the client is trying to solve, then offer evidence about readability and inclusive design, and suggest options that achieve the same intent without excluding users. Document the risk if the client still chooses otherwise; avoid silent changes or blanket refusals.',
    reference: { label: 'W3C WAI — The Business Case for Accessibility', url: 'https://www.w3.org/WAI/business-case/' },
  },
  {
    id: 'work-6',
    topic: 'workplace',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A designer hands off a screen with only the default state. Hover, focus, error, loading, and empty states are missing. What should you do before building?',
    options: [
      { id: 'a', text: 'Assume sensible defaults and ship without raising the missing states' },
      { id: 'b', text: 'Clarify the missing states with the designer, agree on behaviour, and make sure focus and error states are accessible before implementation' },
      { id: 'c', text: 'Implement only the default state and leave the rest as a future bug' },
      { id: 'd', text: 'Tell the client the design is impossible to build' },
    ],
    correct: ['b'],
    explanation:
      'Real interfaces live in their states: focus, disabled, loading, empty, and error. Agreeing on them up front prevents inconsistent guesses and accessibility gaps later. This is a normal design–development conversation, not a reason to block or silently improvise.',
    reference: { label: 'NN/g — Design Systems 101', url: 'https://www.nngroup.com/articles/design-systems-101/' },
  },
]
