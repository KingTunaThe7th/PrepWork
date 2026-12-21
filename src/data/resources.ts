import type { TopicId } from '../types'

export interface Resource {
  title: string
  url: string
  kind: 'Read' | 'Reference' | 'Practice' | 'Interactive'
}

export interface TopicResources {
  idea: string
  resources: Resource[]
}

export const RESOURCES: Record<TopicId, TopicResources> = {
  html: {
    idea: 'Rebuild a sign-up form with native validation, real <label> elements, and meaningful button text. Then audit every image alt value.',
    resources: [
      { title: 'MDN — HTML elements reference', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element', kind: 'Reference' },
      { title: 'web.dev — Learn Forms', url: 'https://web.dev/learn/forms', kind: 'Read' },
    ],
  },
  css: {
    idea: 'Recreate a pricing card in Flexbox and Grid, then resize from 320px to 1440px without a horizontal scrollbar.',
    resources: [
      { title: 'web.dev — Learn CSS', url: 'https://web.dev/learn/css', kind: 'Read' },
      { title: 'MDN — CSS Grid layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout', kind: 'Reference' },
    ],
  },
  javascript: {
    idea: 'Build a small filterable list from scratch, then explain the event loop and the difference between == and === out loud.',
    resources: [
      { title: 'javascript.info — The modern JavaScript tutorial', url: 'https://javascript.info/', kind: 'Read' },
      { title: 'MDN — JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', kind: 'Reference' },
    ],
  },
  react: {
    idea: 'Extract a controlled input and a derived filtered list into components. Remove every unnecessary useEffect.',
    resources: [
      { title: 'React — Learn React', url: 'https://react.dev/learn', kind: 'Read' },
      { title: 'Vite — Getting started', url: 'https://vite.dev/guide/', kind: 'Read' },
    ],
  },
  git: {
    idea: 'Create a branch, make three small commits, open a pull request, then restore an old version with git revert and explain what changed.',
    resources: [
      { title: 'Pro Git — free book', url: 'https://git-scm.com/book/en/v2', kind: 'Read' },
      { title: 'Learn Git Branching', url: 'https://learngitbranching.js.org/', kind: 'Interactive' },
    ],
  },
  accessibility: {
    idea: 'Run a keyboard-only pass over your own project: tab through every control, open and close menus, and check focus order and visible focus.',
    resources: [
      { title: 'WCAG 2.2 — Quick Reference', url: 'https://www.w3.org/WAI/WCAG22/quickref/', kind: 'Reference' },
      { title: 'web.dev — Learn Accessibility', url: 'https://web.dev/learn/accessibility', kind: 'Read' },
      { title: 'WAI-ARIA Authoring Practices', url: 'https://www.w3.org/WAI/ARIA/apg/', kind: 'Reference' },
    ],
  },
  ux: {
    idea: 'Pick one app you use daily. Screenshot one flow, annotate which of Nielsen’s ten heuristics it satisfies or breaks, and propose one fix.',
    resources: [
      { title: 'NN/g — 10 Usability Heuristics', url: 'https://www.nngroup.com/articles/ten-usability-heuristics/', kind: 'Read' },
      { title: 'Laws of UX', url: 'https://lawsofux.com/', kind: 'Reference' },
      { title: 'NN/g — Usability Testing 101', url: 'https://www.nngroup.com/articles/usability-testing-101/', kind: 'Read' },
    ],
  },
  performance: {
    idea: 'Run Lighthouse on one page, find the LCP element, and fix the single biggest bottleneck (image format, lazy loading, or render-blocking script).',
    resources: [
      { title: 'web.dev — Core Web Vitals', url: 'https://web.dev/articles/vitals', kind: 'Read' },
      { title: 'web.dev — Learn Performance', url: 'https://web.dev/learn/performance', kind: 'Read' },
    ],
  },
  testing: {
    idea: 'Write one unit test for a pure function and one Playwright test for a critical user flow. Break the code on purpose and watch both fail.',
    resources: [
      { title: 'Testing Library — About queries', url: 'https://testing-library.com/docs/queries/about/', kind: 'Reference' },
      { title: 'Playwright — Best practices', url: 'https://playwright.dev/docs/best-practices', kind: 'Read' },
      { title: 'Martin Fowler — The Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html', kind: 'Read' },
    ],
  },
  security: {
    idea: 'Audit a form that saves text to the screen: find every place untrusted input is rendered, and make sure it is escaped and not injected as HTML.',
    resources: [
      { title: 'OWASP — Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', kind: 'Reference' },
      { title: 'MDN — Web security', url: 'https://developer.mozilla.org/en-US/docs/Web/Security', kind: 'Read' },
    ],
  },
  workplace: {
    idea: 'Write a two-paragraph project update: what shipped, what slipped, the risk, and the one decision you need from your lead.',
    resources: [
      { title: 'NN/g — Design Critiques', url: 'https://www.nngroup.com/articles/design-critiques/', kind: 'Read' },
      { title: 'Atlassian — Agile estimation', url: 'https://www.atlassian.com/agile/project-management/estimation', kind: 'Read' },
      { title: 'Google SRE — Postmortem culture', url: 'https://sre.google/sre-book/postmortem-culture/', kind: 'Read' },
    ],
  },
  hospitality: {
    idea: 'Write a short service-recovery plan for a front desk: how to acknowledge a complaint in the first 30 seconds, who can approve a room move, and what to record in the shift handover. Then practise saying it out loud.',
    resources: [
      { title: 'Stayntouch — Hotel front desk check-in procedure checklist', url: 'https://www.stayntouch.com/articles/hotel-check-in-procedure-checklist', kind: 'Read' },
      { title: 'EHL Insights — Customer service recovery', url: 'https://insights.ehl.edu/customer-service-recovery-program', kind: 'Read' },
      { title: 'FoodSafety.gov — Safe minimum internal temperatures', url: 'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures', kind: 'Reference' },
    ],
  },
}
