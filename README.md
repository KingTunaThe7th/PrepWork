# PrepWork

PrepWork is a browser-only interview prep app for web development, front-end, UI/UX, and customer service/hospitality roles. It tests your knowledge across 12 topics, shows where your gaps are, and then re-emphasises **a CV you upload** around your result — without inventing experience, projects, or scores.

Nothing personal is bundled with the app. CV Studio starts completely empty and only shows, tailors, and exports the CV file you provide. Everything runs in your browser: there is no backend, no account, and no analytics.

## What it does

- **Diagnostic quiz** — 88 original questions across 12 topics (including customer service & hospitality), every one with an explanation and a source to read next. Difficulty is weighted (foundation 1×, intermediate 1.25×, advanced 1.5×) for the headline score.
- **Five session modes** — Quick check (12), Standard (24), Full mock (48), Topic drill (12, filtered to topics you choose), and Smart practice (12, weighted toward your recent weak topics and previously missed questions).
- **Practice setup** — filter by topic and difficulty, see how many questions match before you start, and optionally run a 45-second timer per question. Impossible filter combinations are disabled with an explanation.
- **Focused quiz runner** — keyboard-first (digits to answer, Enter to submit/advance, `F` to flag), explanations after every answer, readable references, progress tracking, exit with save/resume, and a confirmation before discarding.
- **Results & analytics** — weighted and raw scores, a score band, per-topic breakdown with progress rings, weak-topic detection (under 60%), a filterable answer review (All / Incorrect / Flagged), and one-click **Retry weak topics** that starts a topic drill.
- **History** — every completed attempt in one list with score, mode, date, and topic chips; clearing all saved data asks for confirmation first.
- **CV Studio with CV upload** — upload your CV (`.docx`, `.pdf`, `.txt`, or `.md`), review the parsed contact fields and optional headline, pick a target role for emphasis, choose a free built-in template, and export. The latest quiz result decides what leads: a strengths line in the summary, skill and experience bullet order, and an optional "Currently strengthening" line. The target role is never printed on the CV, and quiz scores, percentages, or question counts never appear.
- **Four CV templates** — Classic, Modern, Editorial, and Compact. Each is single-column and ATS-friendly and changes typography, spacing, and accent colour (in the live preview, print/PDF, and Word export) without altering your content.
- **Exports** — download an ATS-friendly single-column `.docx`, a Markdown backup, or print / save as PDF (print styles isolate the CV and hide the app chrome).
- **Accessible by design** — semantic landmarks, skip link, focus management on navigation and dialogs, visible focus styles, light/dark themes, reduced-motion support, and WCAG 2.2 AA checks via axe in the end-to-end suite.

## Tech stack

- React 19 + TypeScript 7 + Vite 8
- Plain CSS design system (`src/styles/app.css`) with bundled Instrument Sans / Instrument Serif fonts
- `docx` for Word export, `lucide-react` for icons
- `fflate` for reading `.docx` archives, `unpdf` (a serverless build of PDF.js) for extracting text from text-based PDFs — both run client-side and are lazy-loaded
- Vitest + Testing Library (unit and integration), Playwright + `@axe-core/playwright` (end-to-end and accessibility)
- oxlint for linting

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | `tsc -b` only |
| `npm run lint` | oxlint |
| `npm test` | Unit and integration tests (Vitest, run once) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | Playwright end-to-end suite (builds and serves on port 4173) |

## Routes

The app uses hash routing so it works from any static host or sub-path:

| Hash | Screen |
| --- | --- |
| `#/` | Dashboard: readiness ring, resume banner, topic map, next step |
| `#/practice` | Practice setup: mode, topics, difficulty, timer |
| `#/quiz` | Focused quiz runner (active session) |
| `#/results/:attemptId` | Results, topic breakdown, answer review |
| `#/cv` | CV Studio: upload, tailor, export |
| `#/history` | All saved attempts |

## Question bank

| Topic | Questions |
| --- | --- |
| HTML & semantics | 7 |
| CSS & layout | 9 |
| JavaScript | 10 |
| React & tooling | 8 |
| Git & workflow | 5 |
| Accessibility | 8 |
| UI/UX design | 9 |
| Web performance | 6 |
| Testing & QA | 6 |
| Web security | 4 |
| Workplace scenarios | 6 |
| Customer service & hospitality | 10 |
| **Total** | **88** |

Question data lives in `src/data/questions/` (`frontend.ts`, `engineering.ts`, `design.ts`, `workplace.ts`, `hospitality.ts`). Each question has a stable `id`, topic, difficulty, single/multiple/boolean type, options, correct option ids, an explanation, and a reference URL. The test suite checks ids are unique, correct answers exist, explanations/references are present, and every topic has coverage.

## CV Studio

### Uploading a CV

CV Studio starts empty. Upload a file with the **Upload CV** button or by dragging it onto the panel.

- **Accepted formats:** `.docx`, `.pdf` (text-based), `.txt`, `.md` — up to 5 MB.
- **Where it runs:** text extraction and parsing happen entirely in your browser. No file or parsed content is sent to a server.
- **Where it is stored:** the parsed CV is saved in this browser's `localStorage` so it survives a reload. You can replace or remove it at any time; **Remove CV** and **Clear all saved data** erase it.
- **Scanned PDFs and password-protected PDFs:** these are rejected with a message. Export a text-based PDF (or upload `.docx`/`.txt`) instead; OCR is not included.

### How parsing works

`src/lib/cvImport.ts` extracts plain text and then recognises common CV sections by heading:

- Header: name, optional headline, email, phone, location (editable in the Contact details card)
- Professional Summary
- Technical Skills (`Label: item, item` rows become skill groups)
- Experience (job title, company/location, dates, bullets)
- Education
- Languages
- Professional Development / Certifications / Courses
- Additional sections such as Projects, Awards & Honors, Volunteer Experience, Publications, Interests, References, and Activities & Leadership

For cleanest results, use standard headings like `SUMMARY`, `SKILLS`, `EXPERIENCE`, `EDUCATION`, and `LANGUAGES`. If no standard headings are found, the text is kept as a summary and the app tells you so. URLs, social links, and `mailto:` prefixes are stripped during parsing so the output CV never contains links.

Parsing is heuristic (no AI or backend): unusual layouts may need contact details corrected in the sidebar, and the preview should always be reviewed before exporting.

### Templates

Choose a style in the **Template** card; the preview updates immediately and the choice is saved with your CV.

| Template | Look | Best for |
| --- | --- | --- |
| **Classic** | Centred header, serif type, navy headings and rules | Formal applications and conservative ATS pipelines |
| **Modern** | Left-aligned sans, bold name, coral accent rule | Product and tech teams |
| **Editorial** | Serif display name, warm terracotta accent, italic dates | Creative and design-adjacent roles |
| **Compact** | Tight spacing, smaller type, deep teal accents | Long careers that need to stay on one page |

All four templates use the same single-column, ATS-friendly section structure and semantic headings. They change typography, spacing, and accent colour only — never wording, order, or facts. The `.docx` export follows the selected template's fonts, accent colours, alignment, and spacing; Markdown output is style-independent. The templates are built in and free (no external template service, API, or MCP is used).

### Tailoring

`src/lib/cvTailor.ts` builds the preview from the uploaded document plus your choices:

- **Target role** (Front-End / UI/UX, UI/UX Designer, QA / Test Engineer, Accessibility-Focused Front-End) prioritises skill groups and experience bullets by keyword relevance. On upload, the role is pre-selected from your CV's headline when it is recognisable. **The target role is only used for ordering and is never printed on the CV.**
- **Headline (optional)** is your own text, seeded from the uploaded CV's headline and editable under Contact details. Leave it blank and no headline is printed.
- **Latest quiz result** appends a "Strongest area(s)" line to the uploaded summary when a topic scores 60% or more (never a score or percentage), and sorts skill items and experience bullets so stronger or more relevant ones lead.
- **"Currently strengthening"** (off by default) appends a line to Professional Development naming CV-relevant topics under 60% in the latest result.
- **Nothing is invented or removed:** wording, facts, dates, employers, and schools come from your upload; only order, the strengths line, and the optional developing line are added, plus your optional headline and chosen template.
- **No scores:** quiz percentages, question counts, and attempt details never appear in the preview or exports.

### Exports

- **Download `.docx`** — single-column, ATS-friendly Word file with standard headings, built from the same structure as the preview.
- **Print / Save as PDF** — print styles hide the app and page only the CV on A4.
- **Download Markdown backup** — the same content as Markdown.

Empty sections are omitted from both the preview and exports. Filenames follow `Name_CV_Role.docx` (for example `Alex_Rivera_CV_QA.docx`).

## Testing

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

- **Unit / integration (Vitest + jsdom)** — quiz selection, scoring, bands, Smart practice weighting, storage migration/sanitization, CV import/parsing (plain text, Markdown, real `.docx` archives, error cases, role inference), CV tailoring rules and guardrails, template handling and per-template Word styling, `.docx`/Markdown output, data integrity, and full-app Testing Library flows (quiz → upload CV → tailor, template, headline, remove CV → history).
- **End-to-end (Playwright, Chromium)** — dashboard theme persistence, practice filters, keyboard-only quiz run, flagged review, weak-topic retry, save/exit/discard dialogs, results and history, CV Studio empty state, `.docx` upload + tailoring + template switching + headline editing + `.docx`/Markdown/print exports, PDF upload + replacement + rejection + removal with confirmation, and mobile navigation including template selection and horizontal-overflow checks.
- **Accessibility** — every major screen is analysed with axe using WCAG 2.0/2.1/2.2 A and AA tags, in light and dark themes and at desktop and mobile viewports. The suite fails on any violation.

Playwright needs a Chromium build once:

```bash
npx playwright install chromium
```

## CI and deployment

- `.github/workflows/ci.yml` runs on pushes to `main` and on pull requests: install, type-check, lint, unit tests, production build, then Playwright (with Chromium installed) and uploads the Playwright report on failure.
- `.github/workflows/deploy.yml` is **manual only** (`workflow_dispatch`). It builds the app and publishes `dist/` to GitHub Pages. GitHub Pages is not enabled or deployed automatically by pushes.

The Vite `base` is `./` and routing is hash-based, so the build works from a project Pages sub-path as well as from a custom domain.

## Project structure

```
src/
  App.tsx                  routing and app state
  components/              Layout, CvPaper, ConfirmDialog, shared UI
  data/
    topics.ts              12 topics, names, blurbs, strength phrases
    questions/             88 questions split by subject area
    resources.ts           recommended reading/practice per topic
    cv.ts                  generic role definitions and keyword maps (no personal data)
    cvTemplates.ts         built-in CV templates and their Word-export styling
  hooks/useHashRoute.ts    hash router
  lib/
    quiz.ts                selection, scoring, bands, weak topics
    storage.ts             versioned localStorage persistence and migration
    cvImport.ts            in-browser text extraction and CV parsing
    cvTailor.ts            rule-based CV tailoring
    cvExport.ts            .docx, Markdown, download helpers
  screens/                 Dashboard, PracticeSetup, QuizRunner, Results, CvStudio, History
  styles/app.css           design tokens, layout, components, print styles
  test/setup.ts            jsdom test setup
e2e/app.spec.ts            Playwright + axe suite
```

## Notes

- Data is stored under the `prepwork:v1` localStorage key with schema version 2. Legacy version 1 data is migrated automatically: quiz attempts, in-progress sessions, and theme are kept, while any old CV profile/document is dropped.
- Clearing all saved data resets attempts, history, session, uploaded CV, and CV Studio fields to defaults while keeping your theme preference.
- The theme defaults to your operating system's light/dark preference until you toggle it; the choice is saved and applied before first paint.
