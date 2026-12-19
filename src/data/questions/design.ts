import type { Question } from '../../types'

export const DESIGN_QUESTIONS: Question[] = [
  // ---------------------------------------------------------------------------
  // Accessibility (8)
  // ---------------------------------------------------------------------------
  {
    id: 'a11y-1',
    topic: 'accessibility',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is the WCAG 2.2 AA minimum contrast ratio for normal-size body text?',
    options: [
      { id: 'a', text: '2:1' },
      { id: 'b', text: '3:1' },
      { id: 'c', text: '4.5:1' },
      { id: 'd', text: '7:1' },
    ],
    correct: ['c'],
    explanation:
      'AA requires 4.5:1 for normal text and 3:1 for large text (about 18pt regular or 14pt bold). Non-text UI components and graphics need at least 3:1. The 7:1 threshold belongs to AAA.',
    reference: { label: 'WCAG 2.2 — Contrast (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html' },
  },
  {
    id: 'a11y-2',
    topic: 'accessibility',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which statement best describes keyboard accessibility?',
    options: [
      { id: 'a', text: 'Every interactive control can be reached and operated with a keyboard, and focus is never trapped' },
      { id: 'b', text: 'The page works with a mouse and also exposes HTML heading levels' },
      { id: 'c', text: 'Every element has a positive tabindex to force a custom order' },
      { id: 'd', text: 'Keyboard support is only needed for form fields' },
    ],
    correct: ['a'],
    explanation:
      'All functionality, including menus, dialogs, and custom widgets, must work from the keyboard alone (WCAG 2.1.1), and users must be able to move focus away again. Heading structure helps screen-reader navigation but is separate.',
    reference: { label: 'WCAG 2.2 — Keyboard', url: 'https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html' },
  },
  {
    id: 'a11y-3',
    topic: 'accessibility',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'You are building a product page with a choice of size and colour. Which approach gives the most accessible dropdown?',
    options: [
      { id: 'a', text: 'Use a native <select> if it meets the design, or implement the WAI-ARIA combobox pattern with full keyboard support and test it with real assistive technology' },
      { id: 'b', text: 'Build a <div> with an onclick handler and a chevron icon' },
      { id: 'c', text: 'Add role="button" to a <span> and rely on the placeholder for labelling' },
      { id: 'd', text: 'Use a native <select> and add tabindex="1" so it comes first' },
    ],
    correct: ['a'],
    explanation:
      'Native HTML gives keyboard behaviour, focus handling, and announcements for free. A custom widget is only acceptable if it follows the established pattern, supports arrow keys, Escape, type-ahead, and focus return, and is verified with screen readers. Positive tabindex disrupts the page’s natural order.',
    reference: { label: 'WAI-ARIA — Authoring Practices Guide', url: 'https://www.w3.org/WAI/ARIA/apg/' },
  },
  {
    id: 'a11y-4',
    topic: 'accessibility',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A form field with an invalid email only gets a red border. What is missing?',
    options: [
      { id: 'a', text: 'Visible error text (not colour alone) that is programmatically associated with the field, plus a clear instruction on how to fix it' },
      { id: 'b', text: 'A thicker red border and a subtle animation' },
      { id: 'c', text: 'An aria-label that repeats the placeholder' },
      { id: 'd', text: 'A tooltip that appears only on mouse hover' },
    ],
    correct: ['a'],
    explanation:
      'Colour alone is not perceivable to everyone. Add specific text next to the field, link it with aria-describedby, set aria-invalid="true" while invalid, and make sure the message is reachable and announced. A tooltip on hover fails keyboard and touch users.',
    reference: { label: 'WCAG 2.2 — Error identification', url: 'https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html' },
  },
  {
    id: 'a11y-5',
    topic: 'accessibility',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What does a “skip to main content” link do?',
    options: [
      { id: 'a', text: 'Lets keyboard and screen-reader users bypass repeated navigation and jump straight to the main content' },
      { id: 'b', text: 'Skips loading video content on slow connections' },
      { id: 'c', text: 'Hides the footer from search engines' },
      { id: 'd', text: 'Automatically skips to the next form field' },
    ],
    correct: ['a'],
    explanation:
      'Skip links are usually the first focusable element and stay off-screen until they receive focus. Activating one moves focus to the main region so users do not have to tab through the entire header and navigation on every page.',
    reference: { label: 'web.dev — Skip links', url: 'https://web.dev/learn/accessibility/structure#skip_links' },
  },
  {
    id: 'a11y-6',
    topic: 'accessibility',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Which principle should guide your use of ARIA?',
    options: [
      { id: 'a', text: 'Prefer native HTML elements; add ARIA only when native semantics cannot express what you need, and never override native meaning unnecessarily' },
      { id: 'b', text: 'Add role="button" to every link and clickable element' },
      { id: 'c', text: 'Use aria-label on every div so screen readers announce it' },
      { id: 'd', text: 'Add aria-hidden="true" to elements when you want to simplify the DOM' },
    ],
    correct: ['a'],
    explanation:
      'The first rule of ARIA is not to use ARIA if a native element already fits. Incorrect ARIA can remove built-in behaviour or announce misleading roles, and aria-hidden on focusable content creates a trap for keyboard users.',
    reference: { label: 'W3C WAI — ARIA', url: 'https://www.w3.org/WAI/standards-guidelines/aria/' },
  },
  {
    id: 'a11y-7',
    topic: 'accessibility',
    difficulty: 'advanced',
    type: 'single',
    prompt: 'WCAG 2.2 AA includes a minimum target size for pointer inputs. What is the required size (unless an exception applies)?',
    options: [
      { id: 'a', text: '24 × 24 CSS pixels' },
      { id: 'b', text: '44 × 44 CSS pixels' },
      { id: 'c', text: '16 × 16 CSS pixels' },
      { id: 'd', text: 'There is no WCAG requirement for target size' },
    ],
    correct: ['a'],
    explanation:
      'Success criterion 2.5.8 Target Size (Minimum), added in WCAG 2.2 at AA, is 24 × 24 CSS px, with exceptions such as spacing and inline links. 44 × 44 is the AAA-level Target Size (Enhanced) criterion (2.5.5).',
    reference: { label: 'WCAG 2.2 — Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html' },
  },
  {
    id: 'a11y-8',
    topic: 'accessibility',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is the prefers-reduced-motion media feature for?',
    options: [
      { id: 'a', text: 'Reducing or removing non-essential animation and motion for people who have asked their operating system to minimise motion' },
      { id: 'b', text: 'Turning off all JavaScript on low-powered devices' },
      { id: 'c', text: 'Hiding decorative images from screen readers' },
      { id: 'd', text: 'Forcing a dark colour scheme regardless of user preference' },
    ],
    correct: ['a'],
    explanation:
      'Some people experience dizziness, nausea, or migraine from large motion. In CSS, use @media (prefers-reduced-motion: reduce) to tone down or replace animations rather than removing essential feedback. The related setting for colour is prefers-color-scheme.',
    reference: { label: 'MDN — prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion' },
  },

  // ---------------------------------------------------------------------------
  // UI/UX design (9)
  // ---------------------------------------------------------------------------
  {
    id: 'ux-1',
    topic: 'ux',
    difficulty: 'foundation',
    type: 'single',
    prompt: '“The design should always keep users informed about what is going on, through appropriate feedback within a reasonable time.” Which of Nielsen’s heuristics is this?',
    options: [
      { id: 'a', text: 'Visibility of system status' },
      { id: 'b', text: 'Match between system and the real world' },
      { id: 'c', text: 'User control and freedom' },
      { id: 'd', text: 'Consistency and standards' },
    ],
    correct: ['a'],
    explanation:
      'Visibility of system status is about timely feedback: loading indicators, confirmation messages, and clear state changes. User control and freedom is about exits and undo, while consistency is about predictable language and patterns.',
    reference: { label: 'NN/g — 10 Usability Heuristics', url: 'https://www.nngroup.com/articles/ten-usability-heuristics/' },
  },
  {
    id: 'ux-2',
    topic: 'ux',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which is the best open-ended question for a user interview?',
    options: [
      { id: 'a', text: '“Tell me about the last time you booked a flight online. What happened?”' },
      { id: 'b', text: '“Do you like the new checkout design?”' },
      { id: 'c', text: '“Would you use a feature that remembers your seat preference?”' },
      { id: 'd', text: '“Don’t you agree the new layout is much clearer?”' },
    ],
    correct: ['a'],
    explanation:
      'Open questions invite a story about real past behaviour, which is more reliable than opinions about a hypothetical feature. Yes/no, future-intent, and leading questions steer the participant toward the answer you seem to want.',
    reference: { label: 'NN/g — User Interviews', url: 'https://www.nngroup.com/articles/user-interviews/' },
  },
  {
    id: 'ux-3',
    topic: 'ux',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is a wireframe?',
    options: [
      { id: 'a', text: 'A low-fidelity static layout showing structure, hierarchy, and key content blocks without final visual styling' },
      { id: 'b', text: 'A pixel-perfect mockup with final typography and imagery' },
      { id: 'c', text: 'The production HTML and CSS for a page' },
      { id: 'd', text: 'A database diagram of the site’s content model' },
    ],
    correct: ['a'],
    explanation:
      'Wireframes keep the conversation on structure and hierarchy before colour and brand polish. They are cheap to change, so teams can agree on what goes where before investing in visual design or code.',
    reference: { label: 'IxDF — Wireframing', url: 'https://www.interaction-design.org/literature/topics/wireframing' },
  },
  {
    id: 'ux-4',
    topic: 'ux',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is the key difference between a wireframe and an interactive prototype?',
    options: [
      { id: 'a', text: 'A prototype simulates interaction and navigation so people can try a flow; a wireframe communicates static layout and structure' },
      { id: 'b', text: 'A prototype is always high-fidelity while a wireframe can never be tested' },
      { id: 'c', text: 'A wireframe is clickable and a prototype is always made in code' },
      { id: 'd', text: 'There is no practical difference' },
    ],
    correct: ['a'],
    explanation:
      'Prototypes turn screens into an experience: links, transitions, and states that can be tested with users (or with a facilitator running a paper prototype). Wireframes are still valuable for agreeing on structure quickly.',
    reference: { label: 'NN/g — Paper Prototyping', url: 'https://www.nngroup.com/articles/paper-prototyping/' },
  },
  {
    id: 'ux-5',
    topic: 'ux',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Fitts’s Law describes how the time to acquire a target depends on which two factors?',
    options: [
      { id: 'a', text: 'The distance to the target and the size of the target' },
      { id: 'b', text: 'The number of choices and the user’s reading speed' },
      { id: 'c', text: 'The colour contrast and the font size' },
      { id: 'd', text: 'The page load time and the network latency' },
    ],
    correct: ['a'],
    explanation:
      'Targets that are closer and larger are faster and easier to hit. That is why primary actions are big, controls sit near the content or the thumb, and destructive actions should not be tiny targets next to common ones.',
    reference: { label: 'Laws of UX — Fitts’s Law', url: 'https://lawsofux.com/fittss-law/' },
  },
  {
    id: 'ux-6',
    topic: 'ux',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Hick’s Law predicts that the time it takes to make a decision increases with…',
    options: [
      { id: 'a', text: 'The number and complexity of choices available' },
      { id: 'b', text: 'The size of the display only' },
      { id: 'c', text: 'The contrast of the button colours' },
      { id: 'd', text: 'The number of animations on the page' },
    ],
    correct: ['a'],
    explanation:
      'Too many options slow decisions and can cause choice paralysis. Group and prioritise choices, use progressive disclosure, and recommend a default rather than dumping every feature on one screen.',
    reference: { label: 'Laws of UX — Hick’s Law', url: 'https://lawsofux.com/hicks-law/' },
  },
  {
    id: 'ux-7',
    topic: 'ux',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does a design system typically include?',
    options: [
      { id: 'a', text: 'Reusable components, design tokens (colour, type, spacing), and usage guidelines shared across product teams' },
      { id: 'b', text: 'Only a logo and a colour palette' },
      { id: 'c', text: 'A single high-fidelity mockup of the home page' },
      { id: 'd', text: 'Front-end code with no documentation or naming conventions' },
    ],
    correct: ['a'],
    explanation:
      'A design system is the shared source of truth: tokens, a component library, patterns, and guidance on when and how to use them. It helps teams ship consistent, accessible interfaces faster and keeps design and code in sync.',
    reference: { label: 'NN/g — Design Systems 101', url: 'https://www.nngroup.com/articles/design-systems-101/' },
  },
  {
    id: 'ux-8',
    topic: 'ux',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'How many participants does Jakob Nielsen suggest testing with in each round of qualitative usability testing to uncover most major issues?',
    options: [
      { id: 'a', text: 'About 5, then iterate with more rounds' },
      { id: 'b', text: 'At least 50' },
      { id: 'c', text: 'Exactly 2' },
      { id: 'd', text: 'One participant is always enough' },
    ],
    correct: ['a'],
    explanation:
      'In a single round, a handful of users reveal the bulk of recurring problems, and fixing them before testing again gives more value than testing a large sample of the old design. Five is a heuristic, not a rule: specialised or high-risk products need more.',
    reference: { label: 'NN/g — Why You Only Need to Test with 5 Users', url: 'https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/' },
  },
  {
    id: 'ux-9',
    topic: 'ux',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Which of these is an example of a dark pattern?',
    options: [
      { id: 'a', text: 'A subscription cancellation flow that adds extra steps and guilt-inducing prompts while sign-up took one click' },
      { id: 'b', text: 'An error message that explains what went wrong and how to fix it' },
      { id: 'c', text: 'A skip link for keyboard users' },
      { id: 'd', text: 'A high-contrast colour theme option' },
    ],
    correct: ['a'],
    explanation:
      'Dark patterns use deceptive or obstructive design to push people toward choices that benefit the business against their interests — such as confirmshaming, hidden costs, or roach-motel cancellation. Clear errors, skip links, and accessibility options are inclusive design, not dark patterns.',
    reference: { label: 'Deceptive Design — Types of deceptive patterns', url: 'https://www.deceptive.design/types' },
  },
]
