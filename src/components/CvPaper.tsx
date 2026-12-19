import type { TailoredCv } from '../lib/cvTailor'

/** A4-styled CV preview. The same structure is used for .docx and print. */
export function CvPaper({ cv }: { cv: TailoredCv }) {
  const contact = [cv.location, cv.email, cv.phone].filter(Boolean)
  const skillGroups = cv.skillGroups.filter((group) => group.items.length > 0)

  return (
    <article
      className="cv-paper"
      data-template={cv.template}
      aria-label={`CV preview for ${cv.name}`}
    >
      <header className="cv-head">
        <h2 className="cv-name">{cv.name}</h2>
        {cv.headline ? <p className="cv-headline">{cv.headline}</p> : null}
        {contact.length > 0 ? (
          <p className="cv-contact">
            {contact.map((item, index) => (
              <span key={index}>
                {index > 0 ? <span className="cv-sep"> | </span> : null}
                {item}
              </span>
            ))}
          </p>
        ) : null}
      </header>

      {cv.summary ? (
        <section className="cv-section">
          <h3>Professional Summary</h3>
          <p className="cv-summary">{cv.summary}</p>
        </section>
      ) : null}

      {skillGroups.length > 0 ? (
        <section className="cv-section">
          <h3>Technical Skills</h3>
          <dl className="cv-skills">
            {skillGroups.map((group) => (
              <div className="cv-skill-row" key={group.id}>
                <dt>{group.label}:</dt>
                <dd>{group.items.join('; ')}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {cv.development.length > 0 ? (
        <section className="cv-section">
          <h3>Professional Development</h3>
          <ul className="cv-bullets">
            {cv.development.map((line, index) => (
              <li key={`${index}-${line}`}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {cv.experience.length > 0 ? (
        <section className="cv-section">
          <h3>Experience</h3>
          {cv.experience.map((job, jobIndex) => {
            const meta = [job.company, job.location].filter(Boolean).join(', ')
            return (
              <div className="cv-job" key={`${jobIndex}-${job.title}`}>
                <div className="cv-job-head">
                  <p className="cv-job-title">
                    <strong>{job.title}</strong>
                    {meta ? <span>{` | ${meta}`}</span> : null}
                  </p>
                  {job.dates ? <p className="cv-job-dates">{job.dates}</p> : null}
                </div>
                {job.bullets.length > 0 ? (
                  <ul className="cv-bullets">
                    {job.bullets.map((bullet, bulletIndex) => (
                      <li key={`${bulletIndex}-${bullet}`}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )
          })}
        </section>
      ) : null}

      {cv.extraSections.map((section) =>
        section.lines.length > 0 ? (
          <section className="cv-section" key={section.id}>
            <h3>{section.title}</h3>
            <ul className="cv-bullets">
              {section.lines.map((line, index) => (
                <li key={`${index}-${line}`}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null,
      )}

      {cv.education.length > 0 ? (
        <section className="cv-section">
          <h3>Education</h3>
          {cv.education.map((entry, index) => {
            const detailLine = [entry.institution, entry.detail].filter(Boolean).join(' — ')
            return (
              <div className="cv-edu" key={`${index}-${entry.qualification}`}>
                <p className="cv-edu-qual">{entry.qualification}</p>
                {detailLine ? <p className="cv-edu-detail">{detailLine}</p> : null}
              </div>
            )
          })}
        </section>
      ) : null}

      {cv.languages.length > 0 ? (
        <section className="cv-section">
          <h3>Languages</h3>
          <p className="cv-langs">
            {cv.languages.map((item, index) => (
              <span key={`${index}-${item.language}`}>
                {index > 0 ? <span className="cv-sep"> | </span> : null}
                {item.language}
                {item.level ? ` — ${item.level}` : ''}
              </span>
            ))}
          </p>
        </section>
      ) : null}
    </article>
  )
}
