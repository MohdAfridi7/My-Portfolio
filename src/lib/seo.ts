import type { PortfolioData } from '@/data/portfolio';

/** Canonical site origin: Admin → SEO → Site URL, else NEXT_PUBLIC_SITE_URL, else Vercel's production URL, else localhost. */
export function siteUrl(d: PortfolioData): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  const raw = (d.seo.siteUrl || fromEnv || 'http://localhost:3000').trim();
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export function absoluteUrl(d: PortfolioData, path: string): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl(d)}${path.startsWith('/') ? '' : '/'}${path}`;
}

const clean = <T,>(arr: T[]) => arr.filter((x) => typeof x === 'string' && x.trim() !== '');

/** Schema.org graph: Person, WebSite, ProfilePage, BreadcrumbList, FAQPage (AEO) and the projects as an ItemList. */
export function buildJsonLd(d: PortfolioData, lastModified: Date) {
  const { seo, profile } = d;
  const url = siteUrl(d);
  const personId = `${url}/#person`;
  const websiteId = `${url}/#website`;
  const pageId = `${url}/#webpage`;
  const image = absoluteUrl(d, seo.social.ogImage || profile.portrait.src);

  const person: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId,
    name: profile.fullName,
    alternateName: clean(seo.person.alternateNames),
    url,
    image: absoluteUrl(d, profile.portrait.src),
    jobTitle: seo.person.jobTitle || profile.role,
    description: seo.answerSummary || profile.intro,
    email: profile.email ? `mailto:${profile.email}` : undefined,
    sameAs: clean([...seo.person.sameAs, profile.links.linkedin, profile.links.github]).filter((v, i, a) => a.indexOf(v) === i),
    knowsAbout: clean(seo.person.knowsAbout),
    alumniOf: seo.person.alumniOf ? { '@type': 'CollegeOrUniversity', name: seo.person.alumniOf } : undefined,
    worksFor: seo.person.worksFor ? { '@type': 'Organization', name: seo.person.worksFor } : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: seo.person.city || undefined,
      addressRegion: seo.person.region || undefined,
      addressCountry: seo.person.country || undefined,
    },
  };

  const graph: Record<string, unknown>[] = [
    person,
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url,
      name: seo.siteName,
      description: seo.description,
      inLanguage: seo.language,
      publisher: { '@id': personId },
      author: { '@id': personId },
    },
    {
      '@type': 'ProfilePage',
      '@id': pageId,
      url,
      name: seo.title,
      description: seo.description,
      inLanguage: seo.language,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
      mainEntity: { '@id': personId },
      dateModified: lastModified.toISOString(),
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      breadcrumb: { '@id': `${url}/#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}/#breadcrumb`,
      itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: url }],
    },
  ];

  if (d.projects.length) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}/#projects`,
      name: `Projects by ${profile.fullName}`,
      itemListElement: d.projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'CreativeWork',
          name: p.title,
          description: p.logline,
          url: p.link || p.github || `${url}/#originals`,
          image: p.image || undefined,
          dateCreated: p.year,
          keywords: p.stack.join(', '),
          author: { '@id': personId },
          sameAs: p.github || undefined,
        },
      })),
    });
  }

  const faqs = seo.faqs.filter((f) => f.question && f.answer);
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}/#faq`,
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON for a <script type="application/ld+json"> — "<" is escaped so content can never close the tag. */
export const jsonLdString = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

/**
 * llms.txt (GEO): a plain-markdown briefing for AI assistants and answer engines.
 * `full` adds every project, skill, certification and FAQ in detail.
 */
export function buildLlmsTxt(d: PortfolioData, full: boolean): string {
  const { seo, profile } = d;
  const url = siteUrl(d);
  const L: string[] = [];
  L.push(`# ${profile.fullName}`, '', `> ${seo.answerSummary || seo.description}`, '');
  L.push('## Quick facts', '');
  L.push(`- Role: ${seo.person.jobTitle || profile.role}`);
  if (profile.location) L.push(`- Location: ${profile.location}`);
  if (seo.person.alumniOf) L.push(`- Education: ${seo.person.alumniOf}`);
  L.push(`- Website: ${url}`);
  if (profile.email) L.push(`- Email: ${profile.email}`);
  for (const link of clean([...seo.person.sameAs])) L.push(`- Profile: ${link}`);
  if (seo.person.alternateNames.length) L.push(`- Also known as: ${clean(seo.person.alternateNames).join(', ')}`);
  L.push('');

  L.push('## Projects', '');
  for (const p of d.projects) {
    const href = p.link || p.github || url;
    L.push(`- [${p.title}](${href}): ${p.logline} Stack: ${p.stack.join(', ')}.`);
    if (full) {
      for (const b of p.build) L.push(`  - ${b}`);
      if (p.metrics.length) L.push(`  - Results: ${p.metrics.map((m) => `${m.value} ${m.label}`).join('; ')}`);
    }
  }
  L.push('');

  L.push('## Skills', '');
  for (const c of d.skillCategories) L.push(`- ${c.title}: ${c.skills.map((s) => s.name).join(', ')}`);
  L.push('');

  if (full) {
    L.push('## Education', '');
    for (const e of d.education) L.push(`- ${e.degree}, ${e.school}, ${e.place} (${e.period}) — ${e.score}`);
    L.push('', '## Experience', '');
    for (const e of d.experience) {
      L.push(`- ${e.role}, ${e.company}, ${e.place} (${e.period})`);
      for (const p of e.points) L.push(`  - ${p}`);
    }
    L.push('', '## Achievements', '');
    for (const a of d.achievements) L.push(`- ${a.title} — ${a.org}: ${a.detail}`);
    L.push('', '## Certifications', '');
    for (const c of d.certifications) L.push(`- ${c.name} (${c.issuer})`);
    L.push('');
  }

  const faqs = seo.faqs.filter((f) => f.question && f.answer);
  if (faqs.length) {
    L.push('## FAQ', '');
    for (const f of faqs) L.push(`### ${f.question}`, '', f.answer, '');
  }
  L.push('## Optional', '', `- [Full details](${url}/llms-full.txt)`, `- [Sitemap](${url}/sitemap.xml)`, '');
  return L.join('\n');
}
