import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { CV_ROLES } from './data/cv'
import { STORAGE_KEY } from './lib/storage'

const SAMPLE_CV_MD = `# Alex Rivera

**Front-End Developer | UI/UX Focus**

Example City, Exampleland | alex.rivera@example.com | https://alexrivera.example

## Professional Summary

Front-end developer who builds responsive, accessible web interfaces.

## Technical Skills

- Front-end: HTML5, CSS3, JavaScript, React
- Design: Figma, WCAG 2.2, usability testing
- Tools: Git, GitHub, Vite, Playwright

## Experience

### Web Developer — Northwind Studio, Example City

*Jan 2024 – Present*

- Built responsive pages with semantic HTML and CSS.
- Created reusable React components.
- Wrote Vitest unit tests and bug reports for shared components.

## Education

- **BSc Computer Science** — Example University (2023)

## Languages

- English — Fluent
- Khmer — Native
`

async function goTo(user: ReturnType<typeof userEvent.setup>, label: string) {
  const nav = screen.getByRole('navigation', { name: 'Primary' })
  await user.click(within(nav).getByRole('link', { name: label }))
}

describe('PrepWork app flow', () => {
  it('runs a quick check, uploads a CV into CV Studio, tailors it, and clears all data', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Dashboard baseline with no attempts.
    expect(
      screen.getByRole('heading', { level: 1, name: /Know what you know/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('No topic data yet')).toBeInTheDocument()

    // CV Studio is empty by default: no pseudo-CV and no personal details.
    await goTo(user, 'CV Studio')
    await screen.findByRole('heading', { level: 1, name: 'Your CV, re-emphasised.' })
    expect(screen.getByRole('heading', { name: 'Upload your CV to begin' })).toBeInTheDocument()
    expect(screen.getByText('No CV uploaded')).toBeInTheDocument()
    expect(document.querySelector('.cv-paper')).toBeNull()
    expect(document.body.textContent).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/)
    expect(screen.getByLabelText('Upload CV')).toHaveAttribute('type', 'file')

    // Start a default Quick check (12 questions, all topics, no timer).
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    await user.click(within(nav).getByRole('link', { name: 'Practice' }))
    await screen.findByRole('heading', { level: 1, name: /Build a session that fits your gap/ })
    expect(screen.getByText('12 questions')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Start session/ }))

    // Answer all 12 questions: pick the first option, submit, read explanation, continue.
    for (let index = 1; index <= 12; index += 1) {
      const submit = await screen.findByRole('button', { name: 'Submit answer' })
      expect(submit).toBeDisabled()
      expect(screen.getByText(new RegExp(`Question ${index} of 12`))).toBeInTheDocument()

      const radios = screen.queryAllByRole('radio')
      const boxes = screen.queryAllByRole('checkbox')
      const options = [...radios, ...boxes]
      expect(options.length).toBeGreaterThan(0)
      await user.click(options[0])
      expect(submit).toBeEnabled()
      if (index === 2) await user.click(screen.getByRole('button', { name: /flag/i }))

      await user.click(submit)

      // The explanation is focused and names the correct answer.
      const next = await screen.findByRole('button', {
        name: index === 12 ? 'See results' : 'Next question',
      })
      expect(document.activeElement).toHaveAttribute('aria-labelledby', 'explanation-title')
      expect(screen.getByText('Correct:')).toBeInTheDocument()
      expect(screen.getByText('You chose:')).toBeInTheDocument()
      await user.click(next)
    }

    // Results screen and persisted attempt.
    await screen.findByRole('heading', { level: 1, name: /where you stand/i })
    const region = screen.getByRole('region', { name: 'Score summary' })
    expect(within(region).getByText('Weighted score')).toBeInTheDocument()
    expect(within(region).getByText(/\/ 12/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Topic performance/i })).toBeInTheDocument()

    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}')
      expect(saved.attempts).toHaveLength(1)
      expect(saved.attempts[0].total).toBe(12)
      expect(saved.activeSession).toBeNull()
      expect(saved.attempts[0].answers.filter((a: { flagged: boolean }) => a.flagged)).toHaveLength(
        1,
      )
    })

    // Move from the result into CV Studio. It is still empty until a CV is uploaded.
    await user.click(screen.getByRole('link', { name: /Tailor my CV with this result/ }))
    await screen.findByRole('heading', { level: 1, name: 'Your CV, re-emphasised.' })
    expect(screen.getByRole('heading', { name: 'Upload your CV to begin' })).toBeInTheDocument()
    expect(document.querySelector('.cv-paper')).toBeNull()

    // Upload a CV (Markdown). This is the only source of CV content and contact details.
    await user.upload(
      screen.getByLabelText('Upload CV'),
      new File([SAMPLE_CV_MD], 'alex-rivera-cv.md', { type: 'text/markdown' }),
    )
    await screen.findByText('alex-rivera-cv.md')
    expect(screen.getByText('Tailored to latest result')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Latest result' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Full name/i)).toHaveValue('Alex Rivera')
    expect(screen.getByLabelText(/Headline/i)).toHaveValue('Front-End Developer')
    expect(screen.getByLabelText(/^Email/i)).toHaveValue('alex.rivera@example.com')
    expect(screen.getByLabelText(/^Location/i)).toHaveValue('Example City, Exampleland')
    expect(screen.getByLabelText(/Phone/i)).toHaveValue('')

    const paper = document.querySelector('.cv-paper') as HTMLElement
    expect(paper).not.toBeNull()
    expect(paper).toHaveAttribute('data-template', 'classic')
    expect(paper.textContent).toContain('Alex Rivera')
    expect(paper.querySelector('.cv-headline')?.textContent).toBe('Front-End Developer')
    expect(paper.textContent).toContain('alex.rivera@example.com')
    expect(paper.textContent).toContain('Example City, Exampleland')
    expect(paper.textContent).toContain('Northwind Studio')
    expect(paper.textContent).toContain('Front-end developer who builds responsive, accessible web interfaces.')
    expect(paper.textContent).not.toContain('Currently strengthening:')
    // No links, no quiz scores on the CV itself.
    expect(paper.querySelectorAll('a')).toHaveLength(0)
    expect(paper.textContent).not.toMatch(/https?:\/\//)
    expect(paper.textContent).not.toContain('alexrivera.example')
    expect(paper.textContent).not.toMatch(/%/)
    expect(paper.textContent).not.toMatch(/\b\d+\s*\/\s*\d+\b/)
    expect(paper.textContent).not.toMatch(/\b(quiz|score|attempt|correct)\b/i)
    expect(paper.textContent).not.toContain('PrepWork')

    // Switching target role re-emphasises experience without printing the role or changing the headline.
    await user.selectOptions(screen.getByLabelText(/Which role are you tailoring for/), 'qa')
    expect(paper.querySelector('.cv-headline')?.textContent).toBe('Front-End Developer')
    expect(paper.textContent).not.toContain(CV_ROLES.qa.label)
    expect(paper.textContent).not.toContain('QA / Test Engineer')
    expect(paper.textContent).not.toMatch(/%/)
    expect(paper.querySelector('.cv-job .cv-bullets li')?.textContent).toMatch(
      /Vitest unit tests|bug reports/,
    )

    // Choosing a template changes the preview style only; a headline can be edited or removed.
    expect(screen.getByRole('radio', { name: /Classic/ })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: /Modern/ }))
    expect(paper).toHaveAttribute('data-template', 'modern')
    expect(screen.getByRole('radio', { name: /Modern/ })).toBeChecked()
    expect(paper.textContent).toContain('Alex Rivera')
    expect(paper.textContent).not.toMatch(/%/)

    const headlineInput = screen.getByLabelText(/Headline/i)
    await user.clear(headlineInput)
    expect(paper.querySelector('.cv-headline')).toBeNull()
    await user.type(headlineInput, 'Product-minded Developer')
    expect(paper.querySelector('.cv-headline')?.textContent).toBe('Product-minded Developer')

    // Phone entered locally appears on the preview; clearing it removes it again.
    const phoneInput = screen.getByLabelText(/Phone/i)
    await user.type(phoneInput, '+1 555 010 0000')
    expect(paper.textContent).toContain('+1 555 010 0000')
    await user.clear(phoneInput)
    expect(paper.textContent).not.toContain('+1 555 010 0000')

    // "Currently strengthening" is opt-in and off by default.
    const developing = screen.getByLabelText(/Currently strengthening/i)
    expect(developing).not.toBeChecked()
    await user.click(developing)
    expect(developing).toBeChecked()
    await user.click(developing)
    expect(developing).not.toBeChecked()

    // Dark mode toggles the root theme attribute and persists; the uploaded CV persists too.
    const themeButton = screen.getAllByRole('button', { name: /Switch to dark mode/ })[0]
    await user.click(themeButton)
    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('dark')
    })
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({
      settings: { theme: 'dark' },
      cvProfile: {
        name: 'Alex Rivera',
        headline: 'Product-minded Developer',
        targetRole: 'qa',
        template: 'modern',
        showDeveloping: false,
      },
      cvDocument: { fileName: 'alex-rivera-cv.md' },
    })
    await user.click(screen.getAllByRole('button', { name: /Switch to light mode/ })[0])
    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('light')
    })

    // Removing the uploaded CV asks for confirmation and returns to the empty state.
    await goTo(user, 'CV Studio')
    await user.click(screen.getByRole('button', { name: 'Remove CV' }))
    let removeDialog = await screen.findByRole('dialog', { name: 'Remove this CV?' })
    await user.click(within(removeDialog).getByRole('button', { name: 'Keep CV' }))
    expect(document.querySelector('.cv-paper')).not.toBeNull()
    await user.click(screen.getByRole('button', { name: 'Remove CV' }))
    removeDialog = await screen.findByRole('dialog', { name: 'Remove this CV?' })
    await user.click(within(removeDialog).getByRole('button', { name: 'Remove CV' }))
    await screen.findByRole('heading', { name: 'Upload your CV to begin' })
    expect(document.querySelector('.cv-paper')).toBeNull()
    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}')
      expect(saved.cvDocument).toBeNull()
      expect(saved.cvProfile.name).toBe('')
      expect(saved.cvProfile.headline).toBe('')
      expect(saved.cvProfile.template).toBe('classic')
    })

    // History lists the session and clearing everything asks for confirmation.
    await goTo(user, 'History')
    await screen.findByRole('heading', { level: 1, name: /Every attempt, on the record/ })
    expect(screen.getAllByText('Quick check').length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: /Clear all saved data/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Clear all saved data?' })
    await user.click(within(dialog).getByRole('button', { name: 'Keep my data' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: /Clear all saved data/ }))
    const confirmDialog = await screen.findByRole('dialog', { name: 'Clear all saved data?' })
    await user.click(within(confirmDialog).getByRole('button', { name: 'Clear everything' }))
    await screen.findByRole('heading', { level: 1, name: /Know what you know/ })
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}').attempts).toEqual([])
    })
  }, 45_000)

  it('confirms before discarding an in-progress session and resumes it after reload', async () => {
    const user = userEvent.setup()
    const first = render(<App />)
    await user.click(screen.getByRole('link', { name: /Start a practice session/ }))
    await screen.findByRole('heading', { level: 1, name: /Build a session that fits your gap/ })
    await user.click(screen.getByRole('button', { name: /Start session/ }))
    const submit = await screen.findByRole('button', { name: 'Submit answer' })
    const options = [...screen.queryAllByRole('radio'), ...screen.queryAllByRole('checkbox')]
    await user.click(options[0])
    await user.click(submit)
    await screen.findByRole('button', { name: 'Next question' })

    // Exit saves the session and returns to the dashboard with a resume banner.
    await user.click(screen.getByRole('button', { name: /Exit/ }))
    const exitDialog = await screen.findByRole('dialog', { name: 'Leave this session?' })
    await user.click(within(exitDialog).getByRole('button', { name: 'Save & exit' }))
    await screen.findByRole('heading', { level: 1, name: /Know what you know/ })
    expect(screen.getByText('Session in progress')).toBeInTheDocument()

    // Simulate a reload: the persisted session is restored from localStorage.
    first.unmount()
    render(<App />)
    expect(screen.getByText('Session in progress')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Resume$/ }))
    // Resuming to the same question keeps the submitted answer locked with Next available.
    await screen.findByText('Question 1 of 12')
    expect(screen.getByRole('button', { name: 'Next question' })).toBeInTheDocument()

    // Discarding asks for confirmation and removes the session.
    await user.click(screen.getByRole('button', { name: /Exit/ }))
    const secondDialog = await screen.findByRole('dialog', { name: 'Leave this session?' })
    await user.click(within(secondDialog).getByRole('button', { name: 'Save & exit' }))
    await screen.findByRole('heading', { level: 1, name: /Know what you know/ })
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    const discardDialog = await screen.findByRole('dialog', { name: 'Discard this session?' })
    await user.click(within(discardDialog).getByRole('button', { name: 'Keep it' }))
    expect(screen.getByText('Session in progress')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    const finalDialog = await screen.findByRole('dialog', { name: 'Discard this session?' })
    await user.click(within(finalDialog).getByRole('button', { name: 'Discard session' }))
    await waitFor(() => {
      expect(screen.queryByText('Session in progress')).not.toBeInTheDocument()
    })
  }, 30_000)
})
