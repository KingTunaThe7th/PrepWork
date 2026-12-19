import type { Question } from '../../types'

export const FRONTEND_QUESTIONS: Question[] = [
  // ---------------------------------------------------------------------------
  // HTML & semantics (7)
  // ---------------------------------------------------------------------------
  {
    id: 'html-1',
    topic: 'html',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which element is the most appropriate landmark for a set of primary site navigation links?',
    options: [
      { id: 'a', text: '<nav>' },
      { id: 'b', text: '<menu>' },
      { id: 'c', text: '<header>' },
      { id: 'd', text: '<aside>' },
    ],
    correct: ['a'],
    explanation:
      '<nav> identifies a major navigation region and is announced by assistive technology. <menu> is for a list of commands, <header> introduces a page or section, and <aside> holds tangential content.',
    reference: { label: 'MDN — <nav>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav' },
  },
  {
    id: 'html-2',
    topic: 'html',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'A decorative image adds visual polish but conveys no information. What should its alt attribute be?',
    options: [
      { id: 'a', text: 'alt="decorative image"' },
      { id: 'b', text: 'alt="" (an empty alt attribute)' },
      { id: 'c', text: 'Omit the alt attribute entirely' },
      { id: 'd', text: 'alt="image"' },
    ],
    correct: ['b'],
    explanation:
      'An empty alt tells assistive technology to skip the image. Omitting alt can make screen readers announce the file name, and filler text such as “image” adds noise without meaning.',
    reference: { label: 'MDN — <img>: alt', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#alt' },
  },
  {
    id: 'html-3',
    topic: 'html',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which markup programmatically associates the visible label “Email” with its input?',
    options: [
      { id: 'a', text: '<label for="email">Email</label> <input id="email" type="email">' },
      { id: 'b', text: '<span>Email</span> <input type="email" placeholder="Email">' },
      { id: 'c', text: '<div class="label">Email</div> <input type="email" aria-label="Email">' },
      { id: 'd', text: '<input type="email" placeholder="Email">' },
    ],
    correct: ['a'],
    explanation:
      'The label’s for attribute must match the input’s id. A placeholder is not a label: it disappears when typing and usually has weak contrast. Option c is announced but the visible text is not clickable or linked to the field.',
    reference: { label: 'MDN — <label>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label' },
  },
  {
    id: 'html-4',
    topic: 'html',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A control opens an in-page dialog and does not navigate anywhere. Which element should be used?',
    options: [
      { id: 'a', text: '<a href="#">Open</a>' },
      { id: 'b', text: '<div role="button" tabindex="0">Open</div>' },
      { id: 'c', text: '<button type="button">Open</button>' },
      { id: 'd', text: '<span onclick="open()">Open</span>' },
    ],
    correct: ['c'],
    explanation:
      'A native <button> gives keyboard focus, activation with Enter and Space, and the correct button role for free. Links are for navigation, and a div or span needs all of that behaviour rebuilt by hand.',
    reference: { label: 'MDN — <button>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button' },
  },
  {
    id: 'html-5',
    topic: 'html',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is the main purpose of <meta name="viewport" content="width=device-width, initial-scale=1">?',
    options: [
      { id: 'a', text: 'It defines breakpoints for every CSS media query' },
      { id: 'b', text: 'It tells mobile browsers to use the device width as the layout viewport and start at 1× zoom' },
      { id: 'c', text: 'It forces desktop browsers to zoom to 100%' },
      { id: 'd', text: 'It loads a separate mobile stylesheet automatically' },
    ],
    correct: ['b'],
    explanation:
      'Without this tag mobile browsers often use a wide virtual viewport and zoom out. The tag makes responsive CSS behave as designed; breakpoints and stylesheets still come from your CSS.',
    reference: { label: 'MDN — Viewport meta tag', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag' },
  },
  {
    id: 'html-6',
    topic: 'html',
    difficulty: 'intermediate',
    type: 'multiple',
    prompt: 'Which three elements carry meaning about the content they contain? (Select all that apply.)',
    options: [
      { id: 'a', text: '<article>' },
      { id: 'b', text: '<span>' },
      { id: 'c', text: '<figure>' },
      { id: 'd', text: '<div>' },
      { id: 'e', text: '<section>' },
    ],
    correct: ['a', 'c', 'e'],
    explanation:
      '<article>, <figure>, and <section> describe the role of their content. <div> and <span> are generic containers that say nothing about meaning and are best kept for styling or scripting hooks.',
    reference: { label: 'MDN — Semantic HTML', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics' },
  },
  {
    id: 'html-7',
    topic: 'html',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'An image far below the fold should not compete with content at initial load. Which attribute enables native lazy loading?',
    options: [
      { id: 'a', text: 'defer on the <img>' },
      { id: 'b', text: 'loading="lazy" on the <img>' },
      { id: 'c', text: 'async on the <img>' },
      { id: 'd', text: 'fetchpriority="low" on the <img>' },
    ],
    correct: ['b'],
    explanation:
      'loading="lazy" tells the browser to defer fetching an image until it approaches the viewport. defer and async are script attributes; fetchpriority changes relative priority but does not defer the fetch.',
    reference: { label: 'MDN — Lazy loading', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Lazy_loading' },
  },

  // ---------------------------------------------------------------------------
  // CSS & layout (9)
  // ---------------------------------------------------------------------------
  {
    id: 'css-1',
    topic: 'css',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'With box-sizing: border-box, what does a declared width include?',
    options: [
      { id: 'a', text: 'Content only' },
      { id: 'b', text: 'Content and padding' },
      { id: 'c', text: 'Content, padding, and border' },
      { id: 'd', text: 'Content and margin' },
    ],
    correct: ['c'],
    explanation:
      'border-box makes width and height include content, padding, and border, which makes responsive sizing far more predictable. Margin is always outside the box.',
    reference: { label: 'MDN — box-sizing', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing' },
  },
  {
    id: 'css-2',
    topic: 'css',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which layout model is designed for two-dimensional layouts with both rows and columns?',
    options: [
      { id: 'a', text: 'CSS Grid' },
      { id: 'b', text: 'Flexbox' },
      { id: 'c', text: 'Inline-block' },
      { id: 'd', text: 'Floats' },
    ],
    correct: ['a'],
    explanation:
      'CSS Grid controls rows and columns together. Flexbox excels at one-dimensional distribution along a single axis, though items can wrap.',
    reference: { label: 'MDN — CSS Grid layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout' },
  },
  {
    id: 'css-3',
    topic: 'css',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What colour is the paragraph text in the markup below?',
    code: '.card p { color: #1d4ed8; }\n#featured p { color: #15803d; }\n\n<article id="featured" class="card">\n  <p>Hello</p>\n</article>',
    codeLanguage: 'css',
    options: [
      { id: 'a', text: 'Blue (#1d4ed8)' },
      { id: 'b', text: 'Green (#15803d)' },
      { id: 'c', text: 'The browser default black' },
      { id: 'd', text: 'The rule that appears last in the file always wins' },
    ],
    correct: ['b'],
    explanation:
      'Both selectors match, so specificity decides. #featured p has one ID and one type selector (1,0,1), which outranks .card p (0,1,1) regardless of source order.',
    reference: { label: 'MDN — Specificity', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity' },
  },
  {
    id: 'css-4',
    topic: 'css',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which CSS unit is relative to the root element’s font size?',
    options: [
      { id: 'a', text: 'em' },
      { id: 'b', text: 'rem' },
      { id: 'c', text: 'px' },
      { id: 'd', text: 'vh' },
    ],
    correct: ['b'],
    explanation:
      'rem means “root em” and always resolves against the root (html) font size, so component spacing stays consistent. em is relative to the current or parent font size and compounds when nested.',
    reference: { label: 'MDN — <length>', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/length' },
  },
  {
    id: 'css-5',
    topic: 'css',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Which pseudo-class should you style to show a focus ring for keyboard users without leaving it on after a mouse click?',
    options: [
      { id: 'a', text: ':hover' },
      { id: 'b', text: ':active' },
      { id: 'c', text: ':focus-visible' },
      { id: 'd', text: ':focus-within' },
    ],
    correct: ['c'],
    explanation:
      ':focus-visible matches when the browser decides focus should be visibly indicated, typically keyboard navigation, while :focus also matches after a mouse click. Never remove focus styling without a visible replacement.',
    reference: { label: 'MDN — :focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible' },
  },
  {
    id: 'css-6',
    topic: 'css',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which pattern describes a mobile-first responsive stylesheet?',
    options: [
      { id: 'a', text: 'Base styles for small screens, then @media (min-width: …) to enhance for wider screens' },
      { id: 'b', text: 'Base styles for desktop, then @media (max-width: …) for smaller screens' },
      { id: 'c', text: 'Separate HTML files for each screen size' },
      { id: 'd', text: 'JavaScript that rewrites the layout on resize' },
    ],
    correct: ['a'],
    explanation:
      'Mobile-first CSS starts with the content and layout that fit every screen, then adds complexity with min-width media queries as space becomes available. Max-width overrides tend to multiply and fight each other.',
    reference: { label: 'MDN — Using media queries', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries' },
  },
  {
    id: 'css-7',
    topic: 'css',
    difficulty: 'advanced',
    type: 'single',
    prompt: 'Which description of position: sticky is accurate?',
    options: [
      { id: 'a', text: 'The element stays fixed to the viewport at all times, like position: fixed' },
      { id: 'b', text: 'The element behaves as relative until it crosses a threshold in its scrolling container, then sticks while its containing block is still in view' },
      { id: 'c', text: 'The element can only stick horizontally inside a grid' },
      { id: 'd', text: 'The element is removed from normal flow and its space collapses' },
    ],
    correct: ['b'],
    explanation:
      'A sticky element needs an inset such as top: 0, stays within its parent, and stops sticking when the parent scrolls away. It also fails silently if an ancestor has overflow hidden or auto in some setups.',
    reference: { label: 'MDN — position', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/position' },
  },
  {
    id: 'css-8',
    topic: 'css',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does font-size: clamp(1rem, 2vw + 0.5rem, 2rem) do?',
    options: [
      { id: 'a', text: 'Fixes the font size at 2rem on every screen' },
      { id: 'b', text: 'Produces a fluid size that scales with the viewport but never drops below 1rem or exceeds 2rem' },
      { id: 'c', text: 'Chooses the smallest of the three values' },
      { id: 'd', text: 'Applies only inside @media rules' },
    ],
    correct: ['b'],
    explanation:
      'clamp(min, preferred, max) returns the preferred value while keeping it between the minimum and maximum. Here the preferred 2vw + 0.5rem grows with the viewport, bounded by 1rem and 2rem.',
    reference: { label: 'MDN — clamp()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/clamp' },
  },
  {
    id: 'css-9',
    topic: 'css',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A responsive media placeholder must keep a 16:9 box before the image loads. Which CSS property is designed for this?',
    options: [
      { id: 'a', text: 'aspect-ratio: 16 / 9' },
      { id: 'b', text: 'object-fit: cover' },
      { id: 'c', text: 'flex-grow: 1' },
      { id: 'd', text: 'background-size: 16px 9px' },
    ],
    correct: ['a'],
    explanation:
      'aspect-ratio reserves intrinsic proportions so the layout does not jump when media arrives. object-fit controls how replaced content fills its box; it does not reserve space.',
    reference: { label: 'MDN — aspect-ratio', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio' },
  },

  // ---------------------------------------------------------------------------
  // JavaScript (10)
  // ---------------------------------------------------------------------------
  {
    id: 'js-1',
    topic: 'javascript',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'How does === differ from ==?',
    options: [
      { id: 'a', text: '=== compares values without type coercion; == may coerce types before comparing' },
      { id: 'b', text: '=== compares object references only; == compares values' },
      { id: 'c', text: 'They are identical in every case' },
      { id: 'd', text: '== is stricter because it checks types first' },
    ],
    correct: ['a'],
    explanation:
      'Strict equality (===) returns true only when values have the same type and value, apart from NaN. Loose equality (==) converts types, which produces surprises such as "" == 0 being true.',
    reference: { label: 'MDN — Equality comparisons', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality' },
  },
  {
    id: 'js-2',
    topic: 'javascript',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is the value of [1, 2, 3].map((n) => n * 2)?',
    code: 'const result = [1, 2, 3].map((n) => n * 2)',
    options: [
      { id: 'a', text: '[1, 2, 3]' },
      { id: 'b', text: '[2, 4, 6]' },
      { id: 'c', text: 'undefined' },
      { id: 'd', text: '6' },
    ],
    correct: ['b'],
    explanation:
      'map creates a new array of the same length, containing the return value of the callback for each element. The original array is not mutated.',
    reference: { label: 'MDN — Array.prototype.map()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map' },
  },
  {
    id: 'js-3',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does a closure allow a function to do?',
    options: [
      { id: 'a', text: 'Keep access to variables from its outer lexical scope even after that outer function has returned' },
      { id: 'b', text: 'Run asynchronously without blocking the main thread' },
      { id: 'c', text: 'Access private variables from any other function in the file' },
      { id: 'd', text: 'Freeze all variables it reads' },
    ],
    correct: ['a'],
    explanation:
      'Functions capture their lexical environment, not a copy of each value. That is why a counter returned from a function can remember and update its own count between calls.',
    reference: { label: 'MDN — Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures' },
  },
  {
    id: 'js-4',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'In what order will the four letters be logged?',
    code: "console.log('A')\nsetTimeout(() => console.log('B'), 0)\nPromise.resolve().then(() => console.log('C'))\nconsole.log('D')",
    options: [
      { id: 'a', text: 'A, B, C, D' },
      { id: 'b', text: 'A, D, B, C' },
      { id: 'c', text: 'A, D, C, B' },
      { id: 'd', text: 'A, C, D, B' },
    ],
    correct: ['c'],
    explanation:
      'Synchronous code runs first (A, D). Then the microtask queue runs the fulfilled promise callback (C). Timer callbacks are macrotasks and run afterwards (B), even with a 0 ms delay.',
    reference: { label: 'javascript.info — Event loop', url: 'https://javascript.info/event-loop' },
  },
  {
    id: 'js-5',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'This file runs as an ES module (strict mode). What happens when greet() is called?',
    code: "const user = {\n  name: 'Ana',\n  greet() {\n    return this.name\n  },\n}\nconst greet = user.greet\ngreet()",
    options: [
      { id: 'a', text: 'It returns “Ana”' },
      { id: 'b', text: 'It throws a TypeError because this is undefined in a plain function call' },
      { id: 'c', text: 'It returns undefined' },
      { id: 'd', text: 'It returns the value of a global name variable' },
    ],
    correct: ['b'],
    explanation:
      'Detaching a method from its object loses the receiver. In strict mode this is undefined, so reading this.name throws. Calling user.greet() or using bind(user) keeps the receiver.',
    reference: { label: 'MDN — this', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this' },
  },
  {
    id: 'js-6',
    topic: 'javascript',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which array method returns a new array containing only the elements that pass a test?',
    options: [
      { id: 'a', text: 'map()' },
      { id: 'b', text: 'filter()' },
      { id: 'c', text: 'forEach()' },
      { id: 'd', text: 'find()' },
    ],
    correct: ['b'],
    explanation:
      'filter returns a new array of elements whose callback returned true. map transforms every element, forEach returns undefined, and find returns only the first matching element.',
    reference: { label: 'MDN — Array.prototype.filter()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter' },
  },
  {
    id: 'js-7',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is the main benefit of event delegation?',
    options: [
      { id: 'a', text: 'One listener on a common ancestor can handle events for many current and future child elements' },
      { id: 'b', text: 'It makes events fire synchronously' },
      { id: 'c', text: 'It prevents events from bubbling' },
      { id: 'd', text: 'It removes the need for keyboard accessibility' },
    ],
    correct: ['a'],
    explanation:
      'Because events bubble, a parent can inspect event.target and react to clicks on any matching child, including elements added later. Use event.stopPropagation() carefully because it breaks delegation.',
    reference: { label: 'MDN — EventTarget.addEventListener()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener' },
  },
  {
    id: 'js-8',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does an async function always return?',
    options: [
      { id: 'a', text: 'A Promise' },
      { id: 'b', text: 'undefined until the function finishes' },
      { id: 'c', text: 'The awaited value synchronously' },
      { id: 'd', text: 'A generator object' },
    ],
    correct: ['a'],
    explanation:
      'An async function wraps returned values in a resolved Promise and turns thrown errors into a rejected Promise. That is what lets callers use await or .then() consistently.',
    reference: { label: 'MDN — async function', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function' },
  },
  {
    id: 'js-9',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What are copy.name and copy.address.city after this code runs?',
    code: "const user = { name: 'A', address: { city: 'Lisbon' } }\nconst copy = { ...user }\nuser.name = 'B'\nuser.address.city = 'Porto'",
    options: [
      { id: 'a', text: 'copy.name is “A”; copy.address.city is “Porto”' },
      { id: 'b', text: 'copy.name is “B”; copy.address.city is “Porto”' },
      { id: 'c', text: 'copy.name is “A”; copy.address.city is “Lisbon”' },
      { id: 'd', text: 'copy.name is “B”; copy.address.city is “Lisbon”' },
    ],
    correct: ['a'],
    explanation:
      'Spread performs a shallow copy. Top-level primitive properties such as name are copied, so copy keeps “A”, but both objects point to the same nested address object, so the city change shows in both.',
    reference: { label: 'MDN — Spread syntax', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' },
  },
  {
    id: 'js-10',
    topic: 'javascript',
    difficulty: 'intermediate',
    type: 'boolean',
    prompt: 'True or false: declaring an object with const makes its properties immutable, so user.name = "B" will throw an error.',
    options: [
      { id: 'a', text: 'True' },
      { id: 'b', text: 'False' },
    ],
    correct: ['b'],
    explanation:
      'const prevents reassigning the binding (user = anotherObject), not mutating the object it points to. Object.freeze(user) prevents property changes, though it is also shallow.',
    reference: { label: 'MDN — const', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const' },
  },
]
