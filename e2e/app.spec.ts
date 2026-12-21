import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { Document, Packer, Paragraph } from 'docx'
import { strFromU8, unzipSync } from 'fflate'
import { readFileSync } from 'node:fs'
import { QUESTIONS } from '../src/data/questions/index'

async function expectNoAxeViolations(page: Page, context: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(' ')),
  }))
  expect(summary, `axe violations on ${context}`).toEqual([])
}

async function startQuickCheck(page: Page) {
  await page.goto('/#/practice')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Build a session')
  await page.getByRole('button', { name: 'Start session' }).click()
  await expect(page.locator('.question-card')).toBeVisible()
}

/** Index of the first option that is NOT part of the correct answer set. */
async function wrongOptionIndex(page: Page): Promise<number> {
  const prompt = (await page.locator('.question-prompt').innerText()).trim()
  const question = QUESTIONS.find((item) => item.prompt === prompt)
  if (!question) throw new Error(`Question not found in bank: ${prompt}`)
  const labels = page.locator('.option')
  const count = await labels.count()
  for (let index = 0; index < count; index += 1) {
    const value = await labels.nth(index).locator('input').getAttribute('value')
    if (value && !question.correct.includes(value)) return index
  }
  throw new Error(`No incorrect option found for ${question.id}`)
}

/**
 * Answer all 12 Quick check questions. With `wrong: true` every question is
 * answered incorrectly so the resulting attempt deterministically has weak
 * topics for CV tailoring and no strengths at or above 60%.
 */
async function finishQuickCheck(page: Page, options: { keyboard?: boolean; wrong?: boolean } = {}) {
  for (let index = 1; index <= 12; index += 1) {
    await expect(page.locator('.question-card')).toBeVisible()
    if (options.keyboard) {
      await page.keyboard.press('1')
      await page.keyboard.press('Enter')
    } else if (options.wrong) {
      const wrongIndex = await wrongOptionIndex(page)
      await page.locator('.option').nth(wrongIndex).click()
      await page.getByRole('button', { name: 'Submit answer' }).click()
    } else {
      await page.locator('.option').first().click()
      await page.getByRole('button', { name: 'Submit answer' }).click()
    }
    await expect(page.locator('.explanation')).toBeVisible()
    if (options.keyboard) {
      await page.keyboard.press('Enter')
    } else {
      await page.getByRole('button', { name: index === 12 ? 'See results' : 'Next question' }).click()
    }
  }
  await expect(page).toHaveURL(/#\/results\/attempt-/)
  await expect(page.locator('.results-hero')).toBeVisible()
}

/** Builds a realistic synthetic CV as a real .docx buffer. */
async function sampleCvDocx(): Promise<Buffer> {
  const p = (text: string) => new Paragraph(text)
  const b = (text: string) => new Paragraph({ text, bullet: { level: 0 } })
  const doc = new Document({
    sections: [
      {
        children: [
          p('Alex Rivera'),
          p('Front-End Developer | UI/UX Focus'),
          p(
            'Example City, Exampleland | alex.rivera@example.com | +1 555 010 0198 | linkedin.com/in/alexrivera | https://alexrivera.example',
          ),
          p('PROFESSIONAL SUMMARY'),
          p('Front-end developer who builds responsive, accessible web interfaces.'),
          p('TECHNICAL SKILLS'),
          p('Front-end: HTML5, CSS3 (Flexbox, Grid), JavaScript, TypeScript, React'),
          p('Design: Figma, wireframing, WCAG 2.2, usability testing'),
          p('Tools: Git, GitHub, Vite, Playwright'),
          p('PROFESSIONAL EXPERIENCE'),
          p('Web Developer | Northwind Studio, Example City'),
          p('Jan 2024 - Present'),
          b('Built responsive marketing pages with semantic HTML and CSS.'),
          b('Created reusable React components and documented usage.'),
          b('Wrote Vitest unit tests and bug reports for shared UI components.'),
          p('Junior Developer | Acme Digital Co., Ltd., Example City'),
          p('Jun 2022 - Dec 2023'),
          b('Maintained legacy JavaScript and fixed cross-browser layout bugs.'),
          b('Audited release documentation and checked data accuracy before launch.'),
          p('EDUCATION'),
          p('Bachelor of Science in Computer Science'),
          p('Example University — 2022'),
          p('LANGUAGES'),
          p('English — Fluent'),
          p('Khmer — Native'),
          p('PROJECTS'),
          b('Portfolio Website — Built with React and CSS Grid.'),
        ],
      },
    ],
  })
  return Buffer.from(await Packer.toBuffer(doc))
}

const SAMPLE_CV_MD = `# Alex Rivera

**Front-End Developer | UI/UX Focus**

Example City, Exampleland | alex.rivera@example.com | https://alexrivera.example

## Professional Summary

Front-end developer who builds responsive, accessible web interfaces.

## Technical Skills

- Front-end: HTML5, CSS3, JavaScript, React
- Tools: Git, Vite

## Experience

### Web Developer — Northwind Studio, Example City

*Jan 2024 – Present*

- Built responsive pages with semantic HTML and CSS.
- Wrote Vitest unit tests and bug reports for shared components.

## Education

- **BSc Computer Science** — Example University (2023)

## Languages

- English — Fluent
`

/** Renders a text-based CV to PDF with Chromium, the same way a user would export one. */
async function sampleCvPdf(page: Page): Promise<Buffer> {
  const lines = [
    'Jordan Blake',
    'QA Engineer',
    'Example City, Examplestate | jordan.blake@example.com | +1 555 010 0199',
    'PROFESSIONAL SUMMARY',
    'Detail-driven QA engineer who audits documentation and validates data before release.',
    'TECHNICAL SKILLS',
    'Testing: Playwright, Vitest, bug reports, regression testing',
    'Tools: Git, GitHub, Jira',
    'EXPERIENCE',
    'QA Analyst | Brightline Labs, Example City',
    'Jan 2023 - Present',
    '- Audited release documentation and validated test data before launch.',
    '- Wrote Playwright end-to-end tests for critical user flows.',
    'EDUCATION',
    'BSc Computer Science',
    'Example University - 2022',
  ]
  const pdfPage = await page.context().newPage()
  await pdfPage.setContent(
    `<!doctype html><html><body style="font-family: Arial, Helvetica, sans-serif; font-size: 11pt">${lines
      .map((line) => `<p style="margin: 0 0 5px">${line}</p>`)
      .join('')}</body></html>`,
  )
  const pdf = await pdfPage.pdf({ format: 'A4', printBackground: true })
  await pdfPage.close()
  return Buffer.from(pdf)
}

test.describe('PrepWork desktop flows', () => {
  test('dashboard is accessible in light and dark themes and persists the theme', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Know what you know')
    await expectNoAxeViolations(page, 'dashboard light')

    await page.locator('.sidebar').getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    // Let the palette transition settle before measuring contrast.
    await page.waitForTimeout(400)
    await expectNoAxeViolations(page, 'dashboard dark')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.locator('.sidebar').getByRole('button', { name: 'Switch to light mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('practice setup and question screen are accessible', async ({ page }) => {
    await page.goto('/#/practice')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Build a session')
    await expectNoAxeViolations(page, 'practice setup')

    // The customer service & hospitality topic is available as its own practice filter.
    await page.getByRole('button', { name: 'Customer service & hospitality', exact: true }).click()
    await expect(page.locator('.start-summary')).toContainText('10 questions')
    await expect(page.locator('.start-note')).toContainText('match this filter')
    await page.getByRole('button', { name: 'Advanced', exact: true }).click()
    await expect(page.locator('.start-summary')).toContainText('2 questions')
    await expect(page.getByRole('button', { name: 'Start session' })).toBeEnabled()
    await page.getByRole('button', { name: 'All levels', exact: true }).click()
    await page.getByRole('button', { name: 'Customer service & hospitality', exact: true }).click()
    await expect(page.locator('.start-summary')).toContainText('12 questions')

    // Topic filter narrows the pool; Security has 4 questions so the summary adapts.
    await page.getByRole('button', { name: 'Web security', exact: true }).click()
    await expect(page.locator('.start-summary')).toContainText('4 questions')
    await expect(page.locator('.start-note')).toContainText('match this filter')

    // An impossible combination disables Start session (Security has no advanced questions).
    await page.getByRole('button', { name: 'Advanced', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Start session' })).toBeDisabled()
    await page.getByRole('button', { name: 'All levels', exact: true }).click()
    await page.getByRole('button', { name: 'All topics', exact: true }).click()

    await page.getByRole('button', { name: 'Start session' }).click()
    await expect(page.locator('.question-card')).toBeVisible()
    await expectNoAxeViolations(page, 'quiz runner')
  })

  test('completes a quick check with the keyboard, reviews answers and retries weak topics', async ({
    page,
  }) => {
    await startQuickCheck(page)

    // Flag the first question with F, then answer everything incorrectly using
    // the keyboard (wrong option digit + Enter) so weak topics are guaranteed.
    await page.keyboard.press('f')
    await expect(page.getByRole('button', { name: 'Flagged' })).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press(String((await wrongOptionIndex(page)) + 1))
    await page.keyboard.press('Enter')
    await expect(page.locator('.explanation')).toBeFocused()
    await page.keyboard.press('Enter')

    // Remaining questions keyboard-only.
    for (let index = 2; index <= 12; index += 1) {
      await expect(page.locator('.question-card')).toBeVisible()
      await page.keyboard.press(String((await wrongOptionIndex(page)) + 1))
      await page.keyboard.press('Enter')
      await expect(page.locator('.explanation')).toBeVisible()
      await page.keyboard.press('Enter')
    }

    await expect(page).toHaveURL(/#\/results\/attempt-/)
    await expect(page.locator('.results-hero')).toBeVisible()
    await expect(page.locator('.results-stats')).toContainText('Weighted score')
    await expect(page.locator('.results-stats')).toContainText('/ 12')
    await expectNoAxeViolations(page, 'results')

    // Review: the flagged question appears under the Flagged filter and expands.
    await page.getByRole('button', { name: /^Flagged 1$/ }).click()
    const reviewItem = page.locator('.review-item')
    await expect(reviewItem).toHaveCount(1)
    await reviewItem.locator('summary').click()
    await expect(reviewItem.locator('.review-explanation')).toBeVisible()

    // Retry weak topics starts a drill pre-filtered to weak topics.
    const retry = page.locator('.results-hero-actions .btn-accent')
    await retry.click()
    await expect(page.locator('.question-card')).toBeVisible()
    await expect(page.locator('.quiz-topbar .pill')).toContainText('Topic drill')

    // Exit and save; the dashboard shows the in-progress session.
    await page.getByRole('button', { name: 'Exit' }).click()
    const dialog = page.getByRole('dialog', { name: 'Leave this session?' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Keep going' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await page.getByRole('button', { name: 'Exit' }).click()
    await page.getByRole('button', { name: 'Save & exit' }).click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole('status').filter({ hasText: 'Session in progress' })).toBeVisible()

    // Discard asks for confirmation.
    await page.locator('.resume-banner').getByRole('button', { name: 'Discard' }).click()
    const discard = page.getByRole('dialog', { name: 'Discard this session?' })
    await discard.getByRole('button', { name: 'Discard session' }).click()
    await expect(page.locator('.resume-banner')).toHaveCount(0)
  })

  test('CV Studio starts empty, imports a .docx, tailors from the latest result, exports and prints only the CV', async ({
    page,
  }) => {
    // No CV by default: no preview, no seeded personal details.
    await page.goto('/#/cv')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Your CV, re-emphasised')
    await expect(page.getByRole('heading', { name: 'Upload your CV to begin' })).toBeVisible()
    await expect(page.getByText('No CV uploaded')).toBeVisible()
    await expect(page.locator('.cv-paper')).toHaveCount(0)
    const emptyText = (await page.locator('main').innerText()).toLowerCase()
    expect(emptyText).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/)
    expect(emptyText).not.toMatch(/\+\d[\d\s-]{7,}/)
    expect(emptyText).not.toContain('alex rivera')
    await expectNoAxeViolations(page, 'CV Studio empty light')

    await page.locator('.sidebar').getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.waitForTimeout(400)
    await expectNoAxeViolations(page, 'CV Studio empty dark')
    await page.locator('.sidebar').getByRole('button', { name: 'Switch to light mode' }).click()

    // Build a latest result: a Quick check answered entirely wrong.
    await startQuickCheck(page)
    await finishQuickCheck(page, { wrong: true })
    await page.goto('/#/cv')
    await expect(page.getByRole('heading', { name: 'Upload your CV to begin' })).toBeVisible()

    // Upload a real .docx.
    await page.locator('#cv-file-input').setInputFiles({
      name: 'alex-rivera-cv.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: await sampleCvDocx(),
    })
    await expect(page.locator('.cv-file-name')).toHaveText('alex-rivera-cv.docx')
    await expect(page.getByRole('status').filter({ hasText: 'Imported alex-rivera-cv.docx' })).toBeVisible()
    await expect(page.locator('.cv-studio .pill').first()).toHaveText('Tailored to latest result')

    const paper = page.locator('.cv-paper')
    await expect(paper).toBeVisible()
    await expect(paper).toHaveAttribute('data-template', 'classic')
    await expect(page.getByRole('radio', { name: /Classic/ })).toBeChecked()
    // Read textContent (not innerText) so CSS text-transform does not affect comparisons.
    const readPaper = async () => ((await paper.textContent()) ?? '').replace(/\s+/g, ' ').trim()
    const text = await readPaper()
    expect(text).toContain('Alex Rivera')
    // The uploaded CV's own headline is used; the target role is never printed.
    expect(text).toContain('Front-End Developer')
    expect(text).not.toContain('Front-End Developer (UI/UX focus)')
    expect(text).not.toContain('QA / Test Engineer')
    expect(text).toContain('Example City, Exampleland')
    expect(text).toContain('alex.rivera@example.com')
    expect(text).toContain('+1 555 010 0198')
    expect(text).toContain('Northwind Studio')
    expect(text).toContain('Acme Digital Co., Ltd.')
    expect(text).toContain('Bachelor of Science in Computer Science')
    expect(text).toContain('Portfolio Website')
    expect(text).toContain('Front-end developer who builds responsive, accessible web interfaces.')
    // All answers were wrong: no strength is claimed and no score appears.
    expect(text).not.toMatch(/Strongest areas?:/)
    expect(text).not.toContain('Currently strengthening:')
    expect(text).not.toMatch(/%/)
    expect(text).not.toMatch(/\b\d+\s*\/\s*\d+\b/)
    expect(text).not.toMatch(/\b(quiz|score|attempt|correct)\b/i)
    expect(text).not.toContain('PrepWork')
    expect(text).not.toMatch(/https?:\/\//)
    expect(text).not.toContain('linkedin')
    expect(text).not.toContain('alexrivera.example')
    await expect(paper.locator('a')).toHaveCount(0)

    // Contact fields are seeded from the uploaded CV and stay editable.
    await expect(page.locator('#cv-name')).toHaveValue('Alex Rivera')
    await expect(page.locator('#cv-headline-input')).toHaveValue('Front-End Developer')
    await expect(page.locator('#cv-email')).toHaveValue('alex.rivera@example.com')
    await expect(page.locator('#cv-phone')).toHaveValue('+1 555 010 0198')
    await expect(page.locator('#cv-location')).toHaveValue('Example City, Exampleland')
    await expect(paper.locator('.cv-job').first().locator('.cv-bullets li').first()).toContainText(
      'Built responsive marketing pages',
    )

    // Templates: all four styles are selectable and only change the presentation.
    const templateOption = (name: string) => page.locator('.template-option').filter({ hasText: name })
    const beforeTemplate = await readPaper()
    for (const name of ['Modern', 'Editorial', 'Compact']) {
      await templateOption(name).click()
      await expect(paper).toHaveAttribute('data-template', name.toLowerCase())
      await expect(page.getByRole('radio', { name: new RegExp(name) })).toBeChecked()
      await expect(page.getByRole('heading', { name: `${name} template` })).toBeVisible()
      expect(await readPaper()).toBe(beforeTemplate)
    }
    await templateOption('Modern').click()
    await expect(paper).toHaveAttribute('data-template', 'modern')
    await expect(page.getByRole('heading', { name: 'Modern template' })).toBeVisible()

    // The uploaded CV and the chosen template survive a reload.
    await page.reload()
    await expect(page.locator('.cv-file-name')).toHaveText('alex-rivera-cv.docx')
    await expect(paper).toBeVisible()
    await expect(paper).toHaveAttribute('data-template', 'modern')
    await expect(page.locator('#cv-role')).toHaveValue('frontend')
    await expect(page.locator('#cv-headline-input')).toHaveValue('Front-End Developer')

    // Role switch re-emphasises experience, but never injects or changes the headline.
    await page.locator('#cv-role').selectOption('qa')
    await expect(page.locator('#cv-headline-input')).toHaveValue('Front-End Developer')
    await expect(paper.locator('.cv-headline')).toHaveText('Front-End Developer')
    await expect(paper.locator('.cv-job').first().locator('.cv-bullets li').first()).toContainText(
      'Wrote Vitest unit tests',
    )
    const afterRoleSwitch = await readPaper()
    expect(afterRoleSwitch).not.toContain('PrepWork')
    expect(afterRoleSwitch).not.toContain('QA / Test Engineer')
    expect(afterRoleSwitch).not.toContain('Detail-Driven')
    expect(afterRoleSwitch).not.toContain('Accessibility-Focused')

    // Headline is the user's own text: clearing removes it from the CV, typing adds it back.
    await page.locator('#cv-headline-input').fill('')
    await expect(paper.locator('.cv-headline')).toHaveCount(0)
    await page.locator('#cv-headline-input').fill('Product-minded Developer')
    await expect(paper.locator('.cv-headline')).toHaveText('Product-minded Developer')

    // Editing the phone updates the preview; clearing it removes it.
    await page.locator('#cv-phone').fill('')
    await expect(paper).not.toContainText('+1 555 010 0198')
    await page.locator('#cv-phone').fill('+1 555 010 0000')
    await expect(paper).toContainText('+1 555 010 0000')
    await page.locator('#cv-phone').fill('')
    await expect(paper).not.toContainText('+1 555 010 0000')

    // Developing line is opt-in and never prints a score.
    const toggle = page.getByRole('checkbox', { name: /Currently strengthening/ })
    await expect(toggle).not.toBeChecked()
    await expect(paper).not.toContainText('Currently strengthening:')
    await page.locator('.switch-card').click()
    await expect(toggle).toBeChecked()
    await expect(paper).toContainText('Currently strengthening:')
    expect(await readPaper()).not.toMatch(/%/)
    await page.locator('.switch-card').click()
    await expect(toggle).not.toBeChecked()
    await expect(paper).not.toContainText('Currently strengthening:')

    await expectNoAxeViolations(page, 'CV Studio')
    await page.locator('.sidebar').getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.waitForTimeout(400)
    await expectNoAxeViolations(page, 'CV Studio dark')
    await page.locator('.sidebar').getByRole('button', { name: 'Switch to light mode' }).click()

    // Download the Word document and verify its content.
    const docxPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /Download \.docx/ }).click()
    const docxDownload = await docxPromise
    expect(docxDownload.suggestedFilename()).toBe('Alex_Rivera_CV_QA.docx')
    const docxPath = await docxDownload.path()
    expect(docxPath).toBeTruthy()
    const docxBytes = readFileSync(docxPath!)
    expect(docxBytes.subarray(0, 2).toString('latin1')).toBe('PK')
    expect(docxBytes.length).toBeGreaterThan(5000)
    const documentXml = strFromU8(unzipSync(new Uint8Array(docxBytes))['word/document.xml'])
    const docxText = documentXml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')
    expect(docxText).toContain('Alex Rivera')
    expect(docxText).toContain('Product-minded Developer')
    expect(docxText).toContain('Northwind Studio')
    expect(docxText).toContain('PROJECTS')
    // The Word file follows the Modern template’s Word styling and never prints the role.
    expect(documentXml).toContain('Calibri')
    expect(documentXml).toContain('B93C14')
    expect(docxText).not.toContain('QA / Test Engineer')
    expect(docxText).not.toContain('Detail-Driven')
    expect(docxText).not.toMatch(/%/)
    expect(docxText).not.toMatch(/https?:\/\//)
    expect(docxText).not.toContain('linkedin')

    // Markdown backup download.
    const mdPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /Download Markdown backup/ }).click()
    const md = await mdPromise
    expect(md.suggestedFilename()).toBe('Alex_Rivera_CV_QA.md')
    const mdText = readFileSync((await md.path())!, 'utf8')
    expect(mdText).toContain('# Alex Rivera')
    expect(mdText).toContain('**Product-minded Developer**')
    expect(mdText).toContain('## Experience')
    expect(mdText).toContain('## Projects')
    expect(mdText).not.toContain('QA / Test Engineer')
    expect(mdText).not.toMatch(/%/)
    expect(mdText).not.toMatch(/https?:\/\//)
    expect(mdText).not.toContain('linkedin')

    // Print media isolates the CV paper: chrome hidden, paper visible edge-to-edge.
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.sidebar')).toBeHidden()
    await expect(page.locator('.cv-controls')).toBeHidden()
    await expect(page.locator('.screen-head')).toBeHidden()
    await expect(paper).toBeVisible()
    const printWidth = await paper.evaluate((element) => element.getBoundingClientRect().width)
    const pageWidth = await page.evaluate(() => document.documentElement.clientWidth)
    expect(printWidth).toBeGreaterThan(pageWidth * 0.9)

    const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-')
    expect(pdf.length).toBeGreaterThan(10_000)
    await page.emulateMedia({ media: 'screen' })
  })

  test('CV Studio imports a PDF, replaces it, rejects unsupported files, and removes it with confirmation', async ({
    page,
  }) => {
    await page.goto('/#/cv')
    await expect(page.getByRole('heading', { name: 'Upload your CV to begin' })).toBeVisible()

    // Upload a text-based PDF; the role is inferred from its "QA Engineer" headline.
    await page.locator('#cv-file-input').setInputFiles({
      name: 'jordan-blake-cv.pdf',
      mimeType: 'application/pdf',
      buffer: await sampleCvPdf(page),
    })
    await expect(page.locator('.cv-file-name')).toHaveText('jordan-blake-cv.pdf', { timeout: 15_000 })
    const paper = page.locator('.cv-paper')
    await expect(paper).toBeVisible()
    await expect(page.locator('#cv-role')).toHaveValue('qa')
    // The CV shows its own "QA Engineer" headline — not the target role label.
    await expect(page.locator('#cv-headline-input')).toHaveValue('QA Engineer')
    await expect(paper.locator('.cv-headline')).toHaveText('QA Engineer')
    const text = ((await paper.textContent()) ?? '').replace(/\s+/g, ' ').trim()
    expect(text).toContain('Jordan Blake')
    expect(text).not.toContain('QA / Test Engineer')
    expect(text).not.toContain('Detail-Driven')
    expect(text).toContain('jordan.blake@example.com')
    expect(text).toContain('+1 555 010 0199')
    expect(text).toContain('Brightline Labs')
    expect(text).toContain('Jan 2023 – Present')
    expect(text).toContain('Audited release documentation')
    expect(text).toContain('Playwright')
    expect(text).not.toMatch(/%/)
    expect(text).not.toMatch(/https?:\/\//)
    await expect(page.locator('#cv-name')).toHaveValue('Jordan Blake')
    await expect(page.locator('#cv-email')).toHaveValue('jordan.blake@example.com')
    await expect(page.locator('#cv-phone')).toHaveValue('+1 555 010 0199')
    await expect(paper.locator('a')).toHaveCount(0)
    await expect(paper).toHaveAttribute('data-template', 'classic')

    // Unsupported files show an error and leave the current CV untouched.
    await page.locator('#cv-file-input-replace').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from([137, 80, 78, 71, 1, 2, 3]),
    })
    await expect(page.getByRole('alert')).toContainText('Unsupported file type')
    await expect(page.locator('.cv-file-name')).toHaveText('jordan-blake-cv.pdf')
    await expect(paper).toBeVisible()

    // Choose a template, then replace the CV with a Markdown version.
    await page.locator('.template-option').filter({ hasText: 'Compact' }).click()
    await expect(paper).toHaveAttribute('data-template', 'compact')

    const updatedMd = `# Jordan Blake

**Senior QA Engineer**

Example City, Examplestate | jordan.blake@example.com

## Professional Summary

QA engineer focused on release quality and test automation.

## Technical Skills

- Testing: Playwright, Vitest, regression testing
- Tools: Git, Jira

## Experience

QA Analyst | Brightline Labs, Example City
Jan 2023 - Present
- Audited release documentation and validated test data.
- Wrote Playwright end-to-end tests.

## Education

BSc Computer Science
Example University - 2022
`
    await page.locator('#cv-file-input-replace').setInputFiles({
      name: 'jordan-blake-updated.md',
      mimeType: 'text/markdown',
      buffer: Buffer.from(updatedMd),
    })
    await expect(page.locator('.cv-file-name')).toHaveText('jordan-blake-updated.md')
    await expect(page.getByRole('status').filter({ hasText: 'Imported jordan-blake-updated.md' })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Imported jordan-blake-cv.pdf' })).toHaveCount(0)
    // Replacing the file keeps the chosen template and seeds the new headline.
    await expect(paper).toHaveAttribute('data-template', 'compact')
    await expect(page.locator('#cv-headline-input')).toHaveValue('Senior QA Engineer')
    await expect(paper.locator('.cv-headline')).toHaveText('Senior QA Engineer')
    await expect(paper).toContainText('QA engineer focused on release quality and test automation.')
    await expect(paper).not.toContainText('Detail-driven QA engineer')
    await expect(paper).toContainText('jordan.blake@example.com')
    await expect(paper).not.toContainText('QA / Test Engineer')

    // Removing asks for confirmation: cancel keeps the CV, confirming clears it.
    await page.getByRole('button', { name: 'Remove CV' }).click()
    let dialog = page.getByRole('dialog', { name: 'Remove this CV?' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Keep CV' }).click()
    await expect(dialog).toBeHidden()
    await expect(paper).toBeVisible()

    await page.getByRole('button', { name: 'Remove CV' }).click()
    dialog = page.getByRole('dialog', { name: 'Remove this CV?' })
    await dialog.getByRole('button', { name: 'Remove CV' }).click()
    await expect(page.getByRole('heading', { name: 'Upload your CV to begin' })).toBeVisible()
    await expect(page.locator('.cv-paper')).toHaveCount(0)
    const body = (await page.locator('main').innerText()).toLowerCase()
    expect(body).not.toContain('jordan')
    expect(body).not.toContain('jordan.blake@example.com')
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('prepwork:v1') ?? '{}'))
    expect(stored.cvDocument).toBeNull()
    expect(stored.cvProfile.name).toBe('')
    expect(stored.cvProfile.headline).toBe('')
    expect(stored.cvProfile.template).toBe('classic')
    await expectNoAxeViolations(page, 'CV Studio after removal')
  })

  test('history records sessions and clearing data needs confirmation', async ({ page }) => {
    await startQuickCheck(page)
    await finishQuickCheck(page)

    await page.getByRole('link', { name: 'History' }).first().click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every attempt, on the record')
    await expect(page.locator('.history-row')).toHaveCount(1)
    await expect(page.locator('.history-row')).toContainText('Quick check')
    await expectNoAxeViolations(page, 'history')

    await page.getByRole('button', { name: 'Clear all saved data' }).click()
    const dialog = page.getByRole('dialog', { name: 'Clear all saved data?' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Keep my data' }).click()
    await expect(page.locator('.history-row')).toHaveCount(1)

    await page.getByRole('button', { name: 'Clear all saved data' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Clear everything' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Know what you know')
    await expect(page.getByText('No topic data yet')).toBeVisible()
  })
})

test.describe('PrepWork mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('mobile navigation works and key screens pass axe', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.sidebar')).toBeHidden()
    await expect(page.locator('.mobile-nav')).toBeVisible()
    await expect(page.locator('.hero')).toBeVisible()
    await expectNoAxeViolations(page, 'mobile dashboard')

    await page.locator('.mobile-nav').getByRole('link', { name: 'Practice' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Build a session')
    await expectNoAxeViolations(page, 'mobile practice')

    await page.getByRole('button', { name: 'Start session' }).click()
    await expect(page.locator('.question-card')).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)

    await page.locator('.option').first().click()
    await page.getByRole('button', { name: 'Submit answer' }).click()
    await expect(page.locator('.explanation')).toBeVisible()
    await expectNoAxeViolations(page, 'mobile quiz')

    // CV Studio empty state on mobile.
    await page.goto('/#/cv')
    await expect(page.getByRole('heading', { name: 'Upload your CV to begin' })).toBeVisible()
    await expectNoAxeViolations(page, 'mobile CV Studio empty')
    const emptyOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(emptyOverflow).toBeLessThanOrEqual(1)

    // Upload a CV on mobile and check the preview.
    await page.locator('#cv-file-input').setInputFiles({
      name: 'alex-rivera-cv.md',
      mimeType: 'text/markdown',
      buffer: Buffer.from(SAMPLE_CV_MD),
    })
    await expect(page.locator('.cv-paper')).toBeVisible()
    await expect(page.locator('.cv-paper')).toContainText('Alex Rivera')
    const previewOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(previewOverflow).toBeLessThanOrEqual(1)
    await expectNoAxeViolations(page, 'mobile CV Studio preview')

    // Template picker works on mobile too and Compact does not overflow.
    await page.locator('.template-option').filter({ hasText: 'Compact' }).click()
    await expect(page.locator('.cv-paper')).toHaveAttribute('data-template', 'compact')
    const compactOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(compactOverflow).toBeLessThanOrEqual(1)
    await expectNoAxeViolations(page, 'mobile CV Studio compact preview')
  })
})
