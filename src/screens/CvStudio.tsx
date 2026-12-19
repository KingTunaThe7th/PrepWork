import { useMemo, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Info,
  LayoutTemplate,
  Printer,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
} from 'lucide-react'
import { CV_ROLES, CV_ROLE_LIST } from '../data/cv'
import { CV_TEMPLATES, getCvTemplate } from '../data/cvTemplates'
import { TOPIC_BY_ID } from '../data/topics'
import { buildTailoredCv } from '../lib/cvTailor'
import {
  ACCEPTED_CV_EXTENSIONS,
  CvImportError,
  importCvFile,
} from '../lib/cvImport'
import { formatDate, formatMode, getBand } from '../lib/quiz'
import type { Attempt, CvDocument, CvProfile, CvRoleId } from '../types'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { CvPaper } from '../components/CvPaper'
import { Pill, ProgressRing } from '../components/ui'

interface CvStudioProps {
  profile: CvProfile
  document: CvDocument | null
  latestAttempt: Attempt | null
  totalAttempts: number
  onUpdateProfile: (patch: Partial<CvProfile>) => void
  onImportCv: (document: CvDocument, role: CvRoleId) => void
  onRemoveCv: () => void
}

type BusyKind = 'docx' | 'markdown' | null

const ACCEPT_ATTR = ACCEPTED_CV_EXTENSIONS.join(',')

function summarizeDocument(document: CvDocument): string {
  const parts: string[] = []
  if (document.skillGroups.length > 0) {
    parts.push(`${document.skillGroups.length} skill ${document.skillGroups.length === 1 ? 'group' : 'groups'}`)
  }
  if (document.experience.length > 0) {
    parts.push(`${document.experience.length} ${document.experience.length === 1 ? 'role' : 'roles'}`)
  }
  if (document.education.length > 0) {
    parts.push(
      `${document.education.length} ${document.education.length === 1 ? 'education entry' : 'education entries'}`,
    )
  }
  if (document.languages.length > 0) {
    parts.push(`${document.languages.length} ${document.languages.length === 1 ? 'language' : 'languages'}`)
  }
  return parts.length > 0 ? parts.join(' · ') : 'Contact details and summary only'
}

export function CvStudio({
  profile,
  document,
  latestAttempt,
  totalAttempts,
  onUpdateProfile,
  onImportCv,
  onRemoveCv,
}: CvStudioProps) {
  const [busy, setBusy] = useState<BusyKind>(null)
  const [note, setNote] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const [importNote, setImportNote] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [removeOpen, setRemoveOpen] = useState(false)

  const tailored = useMemo(
    () => buildTailoredCv({ profile, document, attempt: latestAttempt }),
    [profile, document, latestAttempt],
  )
  const band = latestAttempt ? getBand(latestAttempt.weightedPercent) : null
  const template = getCvTemplate(profile.template)

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return
    setImporting(true)
    setImportError('')
    setImportNote('')
    setNote('')
    try {
      const result = await importCvFile(file)
      onImportCv(result.document, result.role)
      setImportNote(
        result.sectionsDetected > 0
          ? `Imported ${result.document.fileName}. Review the contact fields and preview below.`
          : `Imported ${result.document.fileName}, but no standard section headings were found. The text was kept as a summary — for best results use headings like Summary, Skills, Experience, and Education.`,
      )
    } catch (error) {
      setImportError(
        error instanceof CvImportError
          ? error.message
          : 'Could not read that CV. Upload a .docx, .pdf, .txt, or .md file.',
      )
    } finally {
      setImporting(false)
    }
  }

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    void handleFile(file)
  }

  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    setDragOver(false)
    if (importing) return
    void handleFile(event.dataTransfer.files?.[0])
  }

  const handleDocx = async () => {
    if (!tailored) return
    setBusy('docx')
    setNote('')
    try {
      const { cvToDocxBlob, cvFileName, downloadBlob } = await import('../lib/cvExport')
      const blob = await cvToDocxBlob(tailored.cv)
      const filename = cvFileName(tailored.cv, 'docx')
      downloadBlob(blob, filename)
      setNote(`Downloaded ${filename}`)
    } catch {
      setNote('Could not create the .docx in this browser. Try the Markdown download or Print / Save as PDF.')
    } finally {
      setBusy(null)
    }
  }

  const handleMarkdown = async () => {
    if (!tailored) return
    setBusy('markdown')
    setNote('')
    try {
      const { cvToMarkdown, cvFileName, downloadBlob } = await import('../lib/cvExport')
      const blob = new Blob([cvToMarkdown(tailored.cv)], { type: 'text/markdown;charset=utf-8' })
      const filename = cvFileName(tailored.cv, 'md')
      downloadBlob(blob, filename)
      setNote(`Downloaded ${filename}`)
    } catch {
      setNote('Could not create the Markdown file in this browser.')
    } finally {
      setBusy(null)
    }
  }

  const handlePrint = () => {
    setNote('Choose “Save as PDF” in the print dialog. Only the CV page is printed.')
    window.print()
  }

  const update = (patch: Partial<CvProfile>) => onUpdateProfile(patch)

  // No uploaded CV yet: nothing personal is shown, only the upload entry point.
  if (!document || !tailored) {
    return (
      <div className="screen cv-studio">
        <header className="screen-head">
          <div>
            <p className="eyebrow">CV Studio</p>
            <h1 id="page-title" className="page-title" tabIndex={-1}>
              Your CV, re-emphasised.
            </h1>
            <p className="lede">
              Upload your CV, take a knowledge check, and PrepWork will re-emphasise your real
              experience around your strongest areas. It never invents roles, projects, or scores.
            </p>
          </div>
          <div className="head-actions">
            <Pill tone="neutral">No CV uploaded</Pill>
          </div>
        </header>

        <section
          className={`card cv-upload-hero${dragOver ? ' is-dragover' : ''}`}
          aria-labelledby="cv-upload-title"
          onDragOver={(event) => {
            event.preventDefault()
            if (!importing) setDragOver(true)
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false)
          }}
          onDrop={onDrop}
        >
          <div className="cv-upload-copy">
            <p className="eyebrow">Your CV</p>
            <h2 id="cv-upload-title" className="section-title">
              Upload your CV to begin
            </h2>
            <p className="cv-upload-lede">
              Nothing is pre-filled. PrepWork starts blank and only shows, tailors, and exports
              the CV you upload.
            </p>
            <ul className="cv-upload-points">
              <li>
                <Check size={15} aria-hidden="true" />
                <span>
                  Reads <strong>.docx, .pdf, .txt, and .md</strong> files up to 5 MB.
                </span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>
                  Standard headings — Summary, Skills, Experience, Education, Languages — give
                  the cleanest result.
                </span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>Parsed and stored only in this browser. No file leaves your device.</span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>Links are stripped; your facts and wording are never invented.</span>
              </li>
            </ul>

            <div className="cv-upload-actions">
              <input
                id="cv-file-input"
                className="sr-only"
                type="file"
                accept={ACCEPT_ATTR}
                onChange={onFileInput}
                disabled={importing}
              />
              <label
                htmlFor="cv-file-input"
                className={`btn btn-accent cv-upload-btn${importing ? ' is-disabled' : ''}`}
                aria-disabled={importing || undefined}
              >
                <Upload size={17} aria-hidden="true" />
                {importing ? 'Reading CV…' : 'Upload CV'}
              </label>
              <a className="text-link" href="#/practice">
                or take a quick check first <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>

            {importError ? (
              <p className="form-error" role="alert">
                {importError}
              </p>
            ) : null}
            <p className="field-hint">
              You can also drag and drop a file onto this panel. Text-based PDFs work best; scanned
              image PDFs need to be exported as text or uploaded as .docx first.
            </p>
          </div>

          <aside className="cv-upload-steps" aria-labelledby="cv-steps-title">
            <p className="eyebrow" id="cv-steps-title">
              How it works
            </p>
            <ol className="cv-step-list">
              <li>
                <span className="cv-step-num" aria-hidden="true">
                  1
                </span>
                <div>
                  <strong>Upload your CV</strong>
                  <span>
                    Contact details, summary, skills, experience, education, and languages are
                    pulled from your file.
                  </span>
                </div>
              </li>
              <li>
                <span className="cv-step-num" aria-hidden="true">
                  2
                </span>
                <div>
                  <strong>Check your contact fields</strong>
                  <span>Edit anything the parser missed in the contact card.</span>
                </div>
              </li>
              <li>
                <span className="cv-step-num" aria-hidden="true">
                  3
                </span>
                <div>
                  <strong>Take a knowledge check</strong>
                  <span>
                    Your latest result reorders skills and experience emphasis and adds a strengths
                    line — never a score.
                  </span>
                </div>
              </li>
              <li>
                <span className="cv-step-num" aria-hidden="true">
                  4
                </span>
                <div>
                  <strong>Export</strong>
                  <span>Download .docx, Markdown, or print to PDF.</span>
                </div>
              </li>
            </ol>
          </aside>
        </section>
      </div>
    )
  }

  return (
    <div className="screen cv-studio">
      <header className="screen-head">
        <div>
          <p className="eyebrow">CV Studio</p>
          <h1 id="page-title" className="page-title" tabIndex={-1}>
            Your CV, re-emphasised.
          </h1>
          <p className="lede">
            Built only from the CV you uploaded. Your latest quiz result decides what leads — it
            never invents roles, projects, or scores.
          </p>
        </div>
        <div className="head-actions">
          <Pill tone={latestAttempt ? 'teal' : 'neutral'}>
            {latestAttempt ? 'Tailored to latest result' : 'Role emphasis'}
          </Pill>
        </div>
      </header>

      {!latestAttempt ? (
        <div className="baseline-banner">
          <div className="baseline-banner-copy">
            <Sparkles size={19} aria-hidden="true" />
            <p>
              <strong>No quiz result yet.</strong> Your CV is shown with{' '}
              {CV_ROLES[profile.targetRole].label} emphasis on skills and experience. Take a quick
              check and the summary, skill order, and optional “Currently strengthening” line will
              adapt to your result.
            </p>
          </div>
          <a className="btn btn-primary btn-sm" href="#/practice">
            Take a quick check
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      ) : null}

      <div className="cv-studio-grid">
        <div className="cv-controls no-print">
          <section className="card control-card cv-file-card" aria-labelledby="cv-file-title">
            <h2 id="cv-file-title" className="control-title">
              <FileText size={17} aria-hidden="true" /> Your CV
            </h2>
            <div className="cv-file-row">
              <span className="cv-file-icon" aria-hidden="true">
                <FileText size={18} />
              </span>
              <div className="cv-file-meta">
                <p className="cv-file-name">{document.fileName}</p>
                <p className="cv-file-sub">
                  {summarizeDocument(document)} · Uploaded {formatDate(document.uploadedAt)}
                </p>
              </div>
            </div>
            <div className="cv-file-actions">
              <input
                id="cv-file-input-replace"
                className="sr-only"
                type="file"
                accept={ACCEPT_ATTR}
                onChange={onFileInput}
                disabled={importing}
              />
              <label
                htmlFor="cv-file-input-replace"
                className={`btn btn-secondary btn-sm cv-upload-btn${importing ? ' is-disabled' : ''}`}
                aria-disabled={importing || undefined}
              >
                <Upload size={15} aria-hidden="true" />
                {importing ? 'Reading CV…' : 'Replace CV'}
              </label>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={() => setRemoveOpen(true)}
                disabled={importing}
              >
                <Trash2 size={15} aria-hidden="true" />
                Remove CV
              </button>
            </div>
            {importError ? (
              <p className="form-error" role="alert">
                {importError}
              </p>
            ) : null}
            {importNote ? (
              <p className="export-note" role="status" aria-live="polite">
                {importNote}
              </p>
            ) : null}
            <p className="field-hint">
              <ShieldCheck size={14} aria-hidden="true" /> The parsed CV stays in this browser.
              Remove it any time; your original file is not changed.
            </p>
          </section>

          <section className="card control-card" aria-labelledby="template-title">
            <h2 id="template-title" className="control-title">
              <LayoutTemplate size={17} aria-hidden="true" /> Template
            </h2>
            <fieldset className="template-fieldset">
              <legend className="sr-only">CV template</legend>
              <div className="template-grid">
                {CV_TEMPLATES.map((item) => {
                  const selected = profile.template === item.id
                  return (
                    <label
                      key={item.id}
                      className={`template-option${selected ? ' is-selected' : ''}`}
                      title={item.description}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        name="cv-template"
                        value={item.id}
                        checked={selected}
                        onChange={() => update({ template: item.id })}
                      />
                      <span className="template-preview" data-template={item.id} aria-hidden="true">
                        <span className="tp-name">Aa</span>
                        <span className="tp-rule" />
                        <span className="tp-line" />
                        <span className="tp-line tp-line-short" />
                        <span className="tp-line" />
                      </span>
                      <span className="template-copy">
                        <span className="template-name">{item.name}</span>
                        <span className="template-tagline">{item.tagline}</span>
                      </span>
                      {selected ? (
                        <span className="template-check" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      ) : null}
                    </label>
                  )
                })}
              </div>
            </fieldset>
            <p className="field-hint">
              Single-column and ATS-friendly. A template changes typography, spacing, and accent
              colour — never your content. The .docx export follows the same font and accent.
            </p>
          </section>

          <section className="card result-basis" aria-labelledby="basis-title">
            <div className="basis-head">
              <div>
                <p className="eyebrow">Tailoring source</p>
                <h2 id="basis-title" className="card-title">
                  {latestAttempt ? 'Latest result' : 'No result yet'}
                </h2>
              </div>
              <Target size={20} aria-hidden="true" />
            </div>
            {latestAttempt && band ? (
              <>
                <div className="basis-body">
                  <ProgressRing
                    value={latestAttempt.weightedPercent}
                    size={86}
                    stroke={8}
                    label={`Latest score ${latestAttempt.weightedPercent} percent`}
                  />
                  <div className="basis-copy">
                    <p className="basis-score">
                      <strong>{band.label}</strong> · {latestAttempt.correct}/{latestAttempt.total}{' '}
                      correct
                    </p>
                    <p className="basis-meta">
                      {formatMode(latestAttempt.config.mode)} · {formatDate(latestAttempt.date)}
                    </p>
                    {tailored.strongest.length > 0 ? (
                      <p className="basis-line">
                        <span className="basis-label">Strongest</span>
                        {tailored.strongest.map((topic) => (
                          <Pill key={topic} tone="teal">
                            {TOPIC_BY_ID[topic].shortName}
                          </Pill>
                        ))}
                      </p>
                    ) : null}
                    {tailored.weak.length > 0 ? (
                      <p className="basis-line">
                        <span className="basis-label">Under 60%</span>
                        {tailored.weak.map((topic) => (
                          <Pill key={topic} tone="accent">
                            {TOPIC_BY_ID[topic].shortName}
                          </Pill>
                        ))}
                      </p>
                    ) : null}
                  </div>
                </div>
                <a className="text-link" href={`#/results/${latestAttempt.id}`}>
                  Open full result <ArrowRight size={14} aria-hidden="true" />
                </a>
              </>
            ) : (
              <>
                <p className="muted-copy">
                  Finish a session to activate result-driven emphasis on your summary, skills, and
                  experience bullets.
                </p>
                <a className="text-link" href="#/practice">
                  Choose a session <ArrowRight size={14} aria-hidden="true" />
                </a>
              </>
            )}
          </section>

          <section className="card control-card" aria-labelledby="role-title">
            <h2 id="role-title" className="control-title">
              Target role
            </h2>
            <label className="field" htmlFor="cv-role">
              <span className="field-label">Which role are you tailoring for?</span>
              <select
                id="cv-role"
                className="text-input"
                value={profile.targetRole}
                onChange={(event) => update({ targetRole: event.target.value as CvRoleId })}
              >
                {CV_ROLE_LIST.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="field-hint">
              Used only to prioritise skill groups and experience bullets. It is never printed on
              your CV — add or edit your own headline under Contact details.
            </p>
          </section>

          <section className="card control-card" aria-labelledby="contact-title">
            <h2 id="contact-title" className="control-title">
              Contact details
            </h2>
            <div className="field-grid">
              <label className="field field-wide" htmlFor="cv-name">
                <span className="field-label">Full name</span>
                <input
                  id="cv-name"
                  className="text-input"
                  type="text"
                  autoComplete="name"
                  value={profile.name}
                  onChange={(event) => update({ name: event.target.value })}
                />
              </label>
              <label className="field field-wide" htmlFor="cv-headline-input">
                <span className="field-label">Headline (optional)</span>
                <input
                  id="cv-headline-input"
                  className="text-input"
                  type="text"
                  value={profile.headline}
                  onChange={(event) => update({ headline: event.target.value })}
                />
              </label>
              <label className="field field-wide" htmlFor="cv-email">
                <span className="field-label">Email</span>
                <input
                  id="cv-email"
                  className="text-input"
                  type="email"
                  autoComplete="email"
                  value={profile.email}
                  onChange={(event) => update({ email: event.target.value })}
                />
              </label>
              <label className="field" htmlFor="cv-location">
                <span className="field-label">Location</span>
                <input
                  id="cv-location"
                  className="text-input"
                  type="text"
                  autoComplete="address-level2"
                  value={profile.location}
                  onChange={(event) => update({ location: event.target.value })}
                />
              </label>
              <label className="field" htmlFor="cv-phone">
                <span className="field-label">Phone (optional)</span>
                <input
                  id="cv-phone"
                  className="text-input"
                  type="tel"
                  autoComplete="tel"
                  value={profile.phone}
                  onChange={(event) => update({ phone: event.target.value })}
                />
              </label>
            </div>
            <p className="field-hint">
              <ShieldCheck size={14} aria-hidden="true" /> Parsed from your uploaded CV and editable
              here. The headline is your own words — the target role is never printed. These details
              stay in this browser and appear only in files you export.
            </p>
          </section>

          <section className="card control-card" aria-labelledby="tailoring-title">
            <h2 id="tailoring-title" className="control-title">
              Result-driven edits
            </h2>
            <label className="switch switch-card">
              <input
                type="checkbox"
                checked={profile.showDeveloping}
                onChange={(event) => update({ showDeveloping: event.target.checked })}
              />
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              <span className="switch-copy">
                <span className="switch-title">Show “Currently strengthening”</span>
                <span className="switch-hint">
                  Adds a Professional Development line naming topics under 60% in your latest
                  result. Off by default — turn it on only if you stand behind that wording.
                </span>
              </span>
            </label>

            <div className="rationale">
              <h3 className="rationale-title">What changed</h3>
              <ul className="rationale-list">
                {tailored.rationale.map((line) => (
                  <li key={line}>
                    <Check size={15} aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="card control-card" aria-labelledby="export-title">
            <h2 id="export-title" className="control-title">
              Export
            </h2>
            <div className="export-actions">
              <button
                type="button"
                className="btn btn-accent btn-block"
                onClick={handleDocx}
                disabled={busy !== null}
              >
                <Download size={17} aria-hidden="true" />
                {busy === 'docx' ? 'Building .docx…' : 'Download .docx'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={handlePrint}
                disabled={busy !== null}
              >
                <Printer size={17} aria-hidden="true" />
                Print / Save as PDF
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={handleMarkdown}
                disabled={busy !== null}
              >
                <FileText size={17} aria-hidden="true" />
                {busy === 'markdown' ? 'Preparing…' : 'Download Markdown backup'}
              </button>
            </div>
            <p className="export-note" role="status" aria-live="polite">
              {note || 'Exports include the contact details shown on the preview.'}
            </p>
            <p className="field-hint">
              The .docx is single-column with standard headings and selectable text for applicant
              tracking systems, styled with the selected template’s font and accent. For PDF, enable
              “Background graphics” only if you want the accent colour.
            </p>
          </section>

          <section className="card ats-card" aria-labelledby="ats-title">
            <h2 id="ats-title" className="control-title">
              <CheckCircle2 size={17} aria-hidden="true" /> ATS checklist
            </h2>
            <ul className="ats-list">
              <li>
                <Check size={14} aria-hidden="true" /> Single column, standard section headings
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> No tables, text boxes, or images
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> No links — URLs are stripped from imported
                text
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> No quiz scores, percentages, or question
                counts
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Wording and facts come from your uploaded CV
                — reordered, never invented
              </li>
            </ul>
          </section>
        </div>

        <section className="cv-preview-wrap" aria-labelledby="preview-title">
          <div className="cv-preview-head no-print">
            <div>
              <p className="eyebrow">Live preview</p>
              <h2 id="preview-title" className="section-title">
                {template.name} template
              </h2>
            </div>
            <span className="preview-meta">
              {totalAttempts} saved {totalAttempts === 1 ? 'session' : 'sessions'} · A4 ·{' '}
              {tailored.usedAttemptId ? 'result-tailored' : 'role-emphasis'}
            </span>
          </div>
          <CvPaper cv={tailored.cv} />
          <p className="preview-footnote no-print">
            <Info size={14} aria-hidden="true" />
            The preview uses the same wording and section order as the .docx export. Print styles
            hide the app and page only the CV.
          </p>
        </section>
      </div>

      {removeOpen ? (
        <ConfirmDialog
          title="Remove this CV?"
          cancelLabel="Keep CV"
          confirmLabel="Remove CV"
          tone="danger"
          onCancel={() => setRemoveOpen(false)}
          onConfirm={() => {
            setRemoveOpen(false)
            setImportError('')
            setImportNote('')
            setNote('')
            onRemoveCv()
          }}
        >
          <p>
            This erases “{document.fileName}” and the contact fields parsed from it from this
            browser. Your quiz history stays, and the original file on your device is not changed.
          </p>
        </ConfirmDialog>
      ) : null}
    </div>
  )
}
