import type { Question } from '../../types'

export const ENGINEERING_QUESTIONS: Question[] = [
  // ---------------------------------------------------------------------------
  // React & tooling (8)
  // ---------------------------------------------------------------------------
  {
    id: 'react-1',
    topic: 'react',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Why should each item rendered from an array have a key prop?',
    options: [
      { id: 'a', text: 'Keys help React identify which items changed, were added, or were removed between renders' },
      { id: 'b', text: 'Keys set the DOM id attribute for CSS styling' },
      { id: 'c', text: 'Keys sort the array automatically' },
      { id: 'd', text: 'Keys prevent the component from re-rendering' },
    ],
    correct: ['a'],
    explanation:
      'React compares the keys of the previous and next lists to match elements with their state. Keys are not passed as props and are separate from the DOM id attribute.',
    reference: { label: 'React — Rendering lists', url: 'https://react.dev/learn/rendering-lists' },
  },
  {
    id: 'react-2',
    topic: 'react',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which of these triggers a component to re-render?',
    options: [
      { id: 'a', text: 'A change to its state or props, or a re-render of its parent' },
      { id: 'b', text: 'Changing a CSS class on a DOM element with JavaScript' },
      { id: 'c', text: 'Mutating a plain variable declared outside the component' },
      { id: 'd', text: 'Only a full page reload' },
    ],
    correct: ['a'],
    explanation:
      'React schedules a render when state or props change (including context or a parent re-render). Mutating a variable or editing the DOM directly does not tell React that anything changed.',
    reference: { label: 'React — Render and commit', url: 'https://react.dev/learn/render-and-commit' },
  },
  {
    id: 'react-3',
    topic: 'react',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What makes a form input a controlled component in React?',
    options: [
      { id: 'a', text: 'Its value comes from state and every change goes through an onChange handler that updates that state' },
      { id: 'b', text: 'It uses the required attribute so the browser validates it' },
      { id: 'c', text: 'It has a ref attached and is read only on submit' },
      { id: 'd', text: 'It uses defaultValue instead of value' },
    ],
    correct: ['a'],
    explanation:
      'With value plus onChange, React state is the single source of truth for what the input displays. Passing defaultValue or using a ref instead makes the input uncontrolled, with the DOM holding its value.',
    reference: { label: 'React — <input>', url: 'https://react.dev/reference/react-dom/components/input' },
  },
  {
    id: 'react-4',
    topic: 'react',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is the purpose of the function returned from useEffect?',
    options: [
      { id: 'a', text: 'It is a cleanup function that runs before the effect runs again and when the component unmounts' },
      { id: 'b', text: 'It prevents the effect from running the first time' },
      { id: 'c', text: 'It returns the effect’s result to the component' },
      { id: 'd', text: 'It runs after every render regardless of dependencies' },
    ],
    correct: ['a'],
    explanation:
      'Cleanup clears timers, subscriptions, or event listeners created by the effect. React runs it before the next effect with changed dependencies and once more on unmount.',
    reference: { label: 'React — useEffect', url: 'https://react.dev/reference/react/useEffect' },
  },
  {
    id: 'react-5',
    topic: 'react',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A list of tasks can be filtered, added to, and reordered. Which key is best?',
    options: [
      { id: 'a', text: 'A stable unique ID that belongs to each task' },
      { id: 'b', text: 'The array index for every item' },
      { id: 'c', text: 'Math.random() generated during each render' },
      { id: 'd', text: 'No key, since the list is dynamic' },
    ],
    correct: ['a'],
    explanation:
      'A stable ID keeps each item’s state attached to the right task when order changes. Index keys break when items are inserted or reordered, and random keys force React to recreate every element on each render.',
    reference: { label: 'React — Keeping list items in order with key', url: 'https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key' },
  },
  {
    id: 'react-6',
    topic: 'react',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'In a Vite project, what does npm run build typically produce?',
    options: [
      { id: 'a', text: 'Optimised production files (HTML, JS, CSS, assets) in the dist folder' },
      { id: 'b', text: 'A running development server with hot reload' },
      { id: 'c', text: 'A published package on the npm registry' },
      { id: 'd', text: 'Only a TypeScript type-check report' },
    ],
    correct: ['a'],
    explanation:
      'Vite bundles and minifies the app into static files in dist/ that any static host can serve. The dev server and on-demand transforms are for development only.',
    reference: { label: 'Vite — Build for production', url: 'https://vite.dev/guide/build' },
  },
  {
    id: 'react-7',
    topic: 'react',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is the main role of package-lock.json?',
    options: [
      { id: 'a', text: 'It records exact dependency versions and integrity hashes so installs are reproducible across machines and CI' },
      { id: 'b', text: 'It stores the npm scripts and package metadata' },
      { id: 'c', text: 'It lists globally installed packages' },
      { id: 'd', text: 'It configures the Vite bundler' },
    ],
    correct: ['a'],
    explanation:
      'package.json declares version ranges; the lockfile pins the resolved dependency tree and should be committed. npm ci installs directly from this lockfile for clean, repeatable builds.',
    reference: { label: 'npm — package-lock.json', url: 'https://docs.npmjs.com/cli/configuring-npm/package-lock-json' },
  },
  {
    id: 'react-8',
    topic: 'react',
    difficulty: 'advanced',
    type: 'single',
    prompt: 'A component shows a filtered list based on a search prop and state. Where should the filtered array normally be computed?',
    options: [
      { id: 'a', text: 'During rendering from the source list and search term (useMemo if the calculation is genuinely expensive)' },
      { id: 'b', text: 'Inside a useEffect that sets a separate state variable' },
      { id: 'c', text: 'In a module-level variable that is overwritten on each search' },
      { id: 'd', text: 'In a ref that is mutated inside an effect' },
    ],
    correct: ['a'],
    explanation:
      'If a value can be calculated from existing props and state, derive it during render. Mirroring it in effect-driven state adds an extra render, can flash stale results, and is harder to keep in sync.',
    reference: { label: 'React — You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' },
  },

  // ---------------------------------------------------------------------------
  // Git & workflow (5)
  // ---------------------------------------------------------------------------
  {
    id: 'git-1',
    topic: 'git',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What does git commit do?',
    options: [
      { id: 'a', text: 'Records the currently staged changes as a snapshot in the local repository’s history' },
      { id: 'b', text: 'Uploads the current branch to the remote repository' },
      { id: 'c', text: 'Automatically stages every changed file in the project' },
      { id: 'd', text: 'Creates a new branch at the current point' },
    ],
    correct: ['a'],
    explanation:
      'A commit is a local snapshot of what you staged. Nothing leaves your machine until you push, and unstaged changes are not included unless you add them first.',
    reference: { label: 'Git — git-commit', url: 'https://git-scm.com/docs/git-commit' },
  },
  {
    id: 'git-2',
    topic: 'git',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which item should be listed in .gitignore rather than committed?',
    options: [
      { id: 'a', text: 'node_modules/' },
      { id: 'b', text: 'package.json' },
      { id: 'c', text: 'package-lock.json' },
      { id: 'd', text: 'vite.config.ts' },
    ],
    correct: ['a'],
    explanation:
      'Dependencies can be reinstalled from the lockfile and should not bloat the repository. package.json, its lockfile, and build config are project source and belong in version control. Never commit .env secrets either.',
    reference: { label: 'GitHub Docs — Ignoring files', url: 'https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files' },
  },
  {
    id: 'git-3',
    topic: 'git',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is the difference between git fetch and git pull?',
    options: [
      { id: 'a', text: 'fetch downloads new commits without changing your working branch; pull fetches and then integrates them into the current branch' },
      { id: 'b', text: 'fetch only works with forks; pull works with any remote' },
      { id: 'c', text: 'pull only downloads commits; fetch merges them' },
      { id: 'd', text: 'They are identical commands with different names' },
    ],
    correct: ['a'],
    explanation:
      'pull is essentially fetch followed by merge or rebase, depending on configuration. fetch is the safe way to inspect what changed on the remote before deciding how to integrate it.',
    reference: { label: 'Git — git-pull', url: 'https://git-scm.com/docs/git-pull' },
  },
  {
    id: 'git-4',
    topic: 'git',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'A commit already pushed to a shared branch introduced a bug. What is the safest way to undo its changes?',
    options: [
      { id: 'a', text: 'Use git revert on that commit, which records a new commit that reverses the change' },
      { id: 'b', text: 'Reset the branch back with git reset --hard and force-push it' },
      { id: 'c', text: 'Delete the shared branch and recreate it from an older commit' },
      { id: 'd', text: 'Edit the old commit message to say it was reverted' },
    ],
    correct: ['a'],
    explanation:
      'revert preserves history and is safe for shared branches because it adds a new commit instead of rewriting existing ones. Force-pushing a reset can erase work other people have already pulled.',
    reference: { label: 'Git — git-revert', url: 'https://git-scm.com/docs/git-revert' },
  },
  {
    id: 'git-5',
    topic: 'git',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is the main purpose of a feature branch?',
    options: [
      { id: 'a', text: 'To isolate work-in-progress so it can be reviewed and merged without destabilising the main branch' },
      { id: 'b', text: 'To make git commands run faster' },
      { id: 'c', text: 'To replace the need for automated tests' },
      { id: 'd', text: 'To automatically deploy every commit to production' },
    ],
    correct: ['a'],
    explanation:
      'A short-lived branch keeps unfinished or risky changes separate from main. You open a pull request, gather review and checks, then merge when it is ready.',
    reference: { label: 'GitHub Docs — GitHub flow', url: 'https://docs.github.com/en/get-started/using-github/github-flow' },
  },

  // ---------------------------------------------------------------------------
  // Web performance (6)
  // ---------------------------------------------------------------------------
  {
    id: 'perf-1',
    topic: 'performance',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which Core Web Vital measures how quickly the main content of a page finishes loading?',
    options: [
      { id: 'a', text: 'Largest Contentful Paint (LCP)' },
      { id: 'b', text: 'Cumulative Layout Shift (CLS)' },
      { id: 'c', text: 'Interaction to Next Paint (INP)' },
      { id: 'd', text: 'Time to First Byte (TTFB)' },
    ],
    correct: ['a'],
    explanation:
      'LCP marks when the largest image or text block in the viewport is rendered. CLS measures visual stability and INP measures responsiveness; TTFB is a supporting diagnostic metric.',
    reference: { label: 'web.dev — Largest Contentful Paint', url: 'https://web.dev/articles/lcp' },
  },
  {
    id: 'perf-2',
    topic: 'performance',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which metric quantifies unexpected layout shifts during the page’s lifetime?',
    options: [
      { id: 'a', text: 'LCP' },
      { id: 'b', text: 'CLS (Cumulative Layout Shift)' },
      { id: 'c', text: 'INP' },
      { id: 'd', text: 'FCP' },
    ],
    correct: ['b'],
    explanation:
      'CLS sums the largest burst of unexpected movement of visible content. Reserving space for images, ads, and fonts with width/height or aspect-ratio is the main fix.',
    reference: { label: 'web.dev — Cumulative Layout Shift', url: 'https://web.dev/articles/cls' },
  },
  {
    id: 'perf-3',
    topic: 'performance',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Which metric replaced First Input Delay (FID) as the Core Web Vitals responsiveness metric?',
    options: [
      { id: 'a', text: 'Interaction to Next Paint (INP)' },
      { id: 'b', text: 'Total Blocking Time (TBT)' },
      { id: 'c', text: 'First Contentful Paint (FCP)' },
      { id: 'd', text: 'Time to First Byte (TTFB)' },
    ],
    correct: ['a'],
    explanation:
      'INP observes the latency of many interactions over the page’s lifetime and reports a high-percentile value, giving a fuller picture than FID, which measured only the input delay of the first interaction.',
    reference: { label: 'web.dev — Interaction to Next Paint', url: 'https://web.dev/articles/inp' },
  },
  {
    id: 'perf-4',
    topic: 'performance',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'You want phones to download a smaller image while desktops get a larger one. Which HTML approach is designed for that?',
    options: [
      { id: 'a', text: 'An <img> with srcset and sizes (or <picture> for art direction), using modern formats like WebP or AVIF' },
      { id: 'b', text: 'A single 4000px image scaled down with CSS width: 100%' },
      { id: 'c', text: 'Setting loading="lazy" on every image, including the hero' },
      { id: 'd', text: 'Replacing images with inline base64 data URIs' },
    ],
    correct: ['a'],
    explanation:
      'srcset and sizes let the browser choose an appropriate resolution based on viewport and pixel density, while <picture> can also switch crops or formats. A single huge image wastes mobile bandwidth, and base64 inflates HTML.',
    reference: { label: 'web.dev — Responsive images', url: 'https://web.dev/articles/responsive-images' },
  },
  {
    id: 'perf-5',
    topic: 'performance',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does adding defer to <script src="app.js"></script> in the <head> do?',
    options: [
      { id: 'a', text: 'Downloads the script in parallel with HTML parsing and executes it after parsing, in document order' },
      { id: 'b', text: 'Blocks HTML parsing until the script has downloaded and run' },
      { id: 'c', text: 'Downloads the script only when the user scrolls near it' },
      { id: 'd', text: 'Executes the script immediately when it finishes downloading, in any order' },
    ],
    correct: ['a'],
    explanation:
      'A classic script without defer blocks parsing at the tag. defer keeps parsing moving, and deferred scripts run in order before DOMContentLoaded. async downloads in parallel too but runs as soon as it is ready.',
    reference: { label: 'MDN — <script>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script' },
  },
  {
    id: 'perf-6',
    topic: 'performance',
    difficulty: 'intermediate',
    type: 'boolean',
    prompt: 'True or false: Adding loading="lazy" to the largest above-the-fold hero image is a good way to improve Largest Contentful Paint.',
    options: [
      { id: 'a', text: 'True' },
      { id: 'b', text: 'False' },
    ],
    correct: ['b'],
    explanation:
      'Lazy loading the LCP image delays its discovery and can make LCP worse. Prioritise it instead with fetchpriority="high", a preload hint when needed, and a well-compressed modern format. Use lazy loading for off-screen images.',
    reference: { label: 'web.dev — Optimise LCP', url: 'https://web.dev/articles/optimize-lcp' },
  },

  // ---------------------------------------------------------------------------
  // Testing & QA (6)
  // ---------------------------------------------------------------------------
  {
    id: 'test-1',
    topic: 'testing',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is a unit test?',
    options: [
      { id: 'a', text: 'A fast, isolated test of a small piece of behaviour such as a function or a single component' },
      { id: 'b', text: 'A test that drives the whole application through a real browser' },
      { id: 'c', text: 'A manual check performed only before release' },
      { id: 'd', text: 'A test that measures server load under many users' },
    ],
    correct: ['a'],
    explanation:
      'Unit tests target a small unit with its dependencies controlled, so they run quickly and pinpoint failures. End-to-end tests cover complete user flows, and load tests measure performance under traffic.',
    reference: { label: 'Martin Fowler — The Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
  },
  {
    id: 'test-2',
    topic: 'testing',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Which type of test best verifies that a critical sign-in flow works from the user’s point of view in a real browser?',
    options: [
      { id: 'a', text: 'An end-to-end test with a tool such as Playwright' },
      { id: 'b', text: 'A unit test of the login button component' },
      { id: 'c', text: 'A snapshot test of the login page’s HTML' },
      { id: 'd', text: 'A spell-check pass over the form labels' },
    ],
    correct: ['a'],
    explanation:
      'End-to-end tests exercise routing, form input, the API or mock, storage, and navigation together in a browser. Unit and snapshot tests are faster but cannot prove those pieces work together for a user.',
    reference: { label: 'Playwright — Best practices', url: 'https://playwright.dev/docs/best-practices' },
  },
  {
    id: 'test-3',
    topic: 'testing',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'What is the purpose of a regression test?',
    options: [
      { id: 'a', text: 'To confirm that a bug which was fixed does not return, and that existing behaviour still works after changes' },
      { id: 'b', text: 'To check that the code still compiles' },
      { id: 'c', text: 'To prove the app loads under heavy traffic' },
      { id: 'd', text: 'To verify that the interface matches the latest design file pixel for pixel' },
    ],
    correct: ['a'],
    explanation:
      'A regression test locks in the expected behaviour around previously broken functionality. Usually you write it alongside the fix, watch it fail before the fix, and keep it in the suite afterwards.',
    reference: { label: 'Wikipedia — Regression testing', url: 'https://en.wikipedia.org/wiki/Regression_testing' },
  },
  {
    id: 'test-4',
    topic: 'testing',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'Which query follows the Testing Library priority of finding elements the way a user would?',
    options: [
      { id: 'a', text: 'getByRole("button", { name: /save/i })' },
      { id: 'b', text: 'container.querySelector(".btn-primary")' },
      { id: 'c', text: 'document.getElementById("save-button")' },
      { id: 'd', text: 'container.querySelector("[data-testid=save]")' },
    ],
    correct: ['a'],
    explanation:
      'Role and accessible-name queries mirror how assistive technology and users identify controls. They also fail when the element has poor semantics or a missing label, so the test doubles as an accessibility check. Test IDs are a last resort.',
    reference: { label: 'Testing Library — About queries', url: 'https://testing-library.com/docs/queries/about/#priority' },
  },
  {
    id: 'test-5',
    topic: 'testing',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which bug report is most useful for a developer to act on?',
    options: [
      { id: 'a', text: 'Steps to reproduce, expected vs actual result, environment, and evidence such as a screenshot or console error' },
      { id: 'b', text: '“The login is broken, please fix.”' },
      { id: 'c', text: 'A screenshot with no description or steps' },
      { id: 'd', text: 'A message saying you do not like the colour of the button' },
    ],
    correct: ['a'],
    explanation:
      'A reproducible bug report lets someone else trigger the problem and see the gap between expected and actual behaviour. Details such as browser, viewport, and error messages save back-and-forth and make regressions easier to confirm.',
    reference: { label: 'Atlassian — Bug tracking in Jira', url: 'https://www.atlassian.com/software/jira/features/bug-tracking' },
  },
  {
    id: 'test-6',
    topic: 'testing',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does it mean when an automated test is flaky?',
    options: [
      { id: 'a', text: 'It passes and fails intermittently without code changes, often because of timing, shared state, or ordering' },
      { id: 'b', text: 'It always fails until someone rewrites the feature' },
      { id: 'c', text: 'It takes a long time to run' },
      { id: 'd', text: 'It only runs in continuous integration' },
    ],
    correct: ['a'],
    explanation:
      'Flaky tests erode trust in the suite. Common fixes include waiting for user-visible conditions instead of arbitrary timeouts, isolating test data, and preventing tests from depending on each other’s order.',
    reference: { label: 'Playwright — Test retries', url: 'https://playwright.dev/docs/test-retries' },
  },

  // ---------------------------------------------------------------------------
  // Web security (4)
  // ---------------------------------------------------------------------------
  {
    id: 'sec-1',
    topic: 'security',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Which practice best protects against cross-site scripting (XSS) when displaying untrusted user input in HTML?',
    options: [
      { id: 'a', text: 'Escape or encode the data for the output context and render it as text, letting your framework auto-escape it' },
      { id: 'b', text: 'Store all user input in localStorage before rendering it' },
      { id: 'c', text: 'Send the data with GET instead of POST' },
      { id: 'd', text: 'Minify the JavaScript bundle' },
    ],
    correct: ['a'],
    explanation:
      'XSS happens when input is interpreted as executable markup or script. React escapes text by default, so treat dangerouslySetInnerHTML, innerHTML, and eval with suspicion. Storage location and HTTP method do not sanitise output.',
    reference: { label: 'OWASP — XSS Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
  },
  {
    id: 'sec-2',
    topic: 'security',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'Why should API tokens or other secrets never be embedded in front-end code or stored in localStorage?',
    options: [
      { id: 'a', text: 'Anything shipped to or readable by the browser can be viewed or stolen by the user or injected scripts' },
      { id: 'b', text: 'localStorage is too small to hold a token' },
      { id: 'c', text: 'Tokens expire immediately when stored in a browser' },
      { id: 'd', text: 'Front-end code cannot make HTTPS requests' },
    ],
    correct: ['a'],
    explanation:
      'There is no secret in a public client. Bundled environment variables are visible in the built JavaScript, and localStorage is readable by any script running on the page. Keep privileged credentials on a server you control.',
    reference: { label: 'OWASP — Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' },
  },
  {
    id: 'sec-3',
    topic: 'security',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does HTTPS protect when a user visits a website?',
    options: [
      { id: 'a', text: 'Data in transit between the browser and the server, providing encryption and integrity' },
      { id: 'b', text: 'Data stored in the server’s database' },
      { id: 'c', text: 'The site against every kind of XSS vulnerability' },
      { id: 'd', text: 'The user against phishing sites that also have valid certificates' },
    ],
    correct: ['a'],
    explanation:
      'TLS encrypts and authenticates the connection so others on the network cannot read or silently alter traffic. It does not sanitise your input handling, encrypt data at rest, or prove that a site is trustworthy.',
    reference: { label: 'MDN — Transport Layer Security', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security' },
  },
  {
    id: 'sec-4',
    topic: 'security',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What is cross-site request forgery (CSRF)?',
    options: [
      { id: 'a', text: 'An attacker tricks a logged-in user’s browser into sending unwanted requests to a site where the user is authenticated' },
      { id: 'b', text: 'An attacker injects script into a page through a comment field' },
      { id: 'c', text: 'An attacker intercepts and decrypts traffic on the network' },
      { id: 'd', text: 'An attacker overwhelms a server with too many requests' },
    ],
    correct: ['a'],
    explanation:
      'The browser automatically attaches cookies to requests, so a malicious page can trigger state-changing actions. Defences include SameSite cookies, anti-CSRF tokens, and checking Origin or Referer headers on the server.',
    reference: { label: 'OWASP — CSRF Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html' },
  },
]
