import type { PortfolioData } from '@/data/portfolio';

/**
 * Server-rendered, semantic copy of the portfolio. The animated UI is client-only, so without this
 * crawlers that do not run JavaScript (most AI crawlers) would see an empty page.
 * It mirrors exactly what the visible site says and is visually hidden (screen-reader-only), not cloaked.
 */
export default function SeoContent({ data }: { data: PortfolioData }) {
  const { profile, seo, projects, education, experience, skillCategories, achievements, certifications } = data;
  const faqs = seo.faqs.filter((f) => f.question && f.answer);
  return (
    <article className="sr-only" aria-label={`About ${profile.fullName}`}>
      <h1>
        {profile.fullName} — {seo.person.jobTitle || profile.role}
      </h1>
      <p>{seo.answerSummary || profile.intro}</p>
      <p>{profile.intro}</p>
      <p>
        Location: {profile.location}. Email: <a href={`mailto:${profile.email}`}>{profile.email}</a>.
      </p>
      <ul>
        {[...seo.person.sameAs, profile.links.linkedin, profile.links.github]
          .filter((v, i, a) => v && a.indexOf(v) === i)
          .map((l) => (
            <li key={l}>
              <a href={l} rel="me noopener">
                {l}
              </a>
            </li>
          ))}
      </ul>

      <section>
        <h2>Projects by {profile.fullName}</h2>
        {projects.map((p) => (
          <div key={p.id}>
            <h3>{p.title}</h3>
            <p>
              {p.genre} ({p.year}). {p.logline}
            </p>
            <p>Tech stack: {p.stack.join(', ')}.</p>
            {p.build.map((b) => (
              <p key={b}>{b}</p>
            ))}
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
              {p.metrics.map((m) => (
                <li key={m.label}>
                  {m.value} {m.label}
                </li>
              ))}
            </ul>
            {p.link && (
              <p>
                <a href={p.link}>{p.title} — live project</a>
              </p>
            )}
            {p.github && (
              <p>
                <a href={p.github}>{p.title} — source code</a>
              </p>
            )}
          </div>
        ))}
      </section>

      <section>
        <h2>Education</h2>
        <ul>
          {education.map((e) => (
            <li key={e.school}>
              {e.degree}, {e.school}, {e.place} ({e.period}) — {e.score}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Experience</h2>
        {experience.map((e) => (
          <div key={e.company}>
            <h3>
              {e.role}, {e.company}, {e.place} ({e.period})
            </h3>
            <ul>
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>Skills</h2>
        {skillCategories.map((c) => (
          <p key={c.id}>
            {c.title}: {c.skills.map((s) => s.name).join(', ')}
          </p>
        ))}
      </section>

      <section>
        <h2>Achievements</h2>
        <ul>
          {achievements.map((a) => (
            <li key={a.id}>
              {a.title} — {a.org}. {a.detail}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Certifications</h2>
        <ul>
          {certifications.map((c) => (
            <li key={`${c.issuer}-${c.name}`}>
              {c.name} ({c.issuer})
            </li>
          ))}
        </ul>
      </section>

      {faqs.length > 0 && (
        <section>
          <h2>Frequently asked questions</h2>
          {faqs.map((f) => (
            <div key={f.question}>
              <h3>{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}
        </section>
      )}
    </article>
  );
}
