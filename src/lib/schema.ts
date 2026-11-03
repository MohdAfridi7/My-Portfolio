/**
 * Shared description of the portfolio content. It drives BOTH the admin form editor
 * and the server-side sanitising of whatever the admin saves, so a bad save can never
 * crash the public site.
 */
import { MOTIFS, defaultPortfolio, type PortfolioKey } from '@/data/portfolio';

export type Field =
  | { type: 'text'; label: string; multiline?: boolean; optional?: boolean; placeholder?: string; help?: string; max?: number }
  | { type: 'color'; label: string }
  | { type: 'select'; label: string; options: string[] }
  | { type: 'file'; label: string; accept: string; optional?: boolean; help?: string }
  | { type: 'strings'; label: string; help?: string }
  | { type: 'object'; label: string; fields: Record<string, Field> }
  | { type: 'list'; label: string; item: Field; titleKey?: string };

const text = (label: string, o: Partial<Extract<Field, { type: 'text' }>> = {}): Field => ({ type: 'text', label, ...o });
const strings = (label: string, help?: string): Field => ({ type: 'strings', label, help });
const obj = (label: string, fields: Record<string, Field>): Field => ({ type: 'object', label, fields });
const list = (label: string, item: Field, titleKey?: string): Field => ({ type: 'list', label, item, titleKey });
const color = (label: string): Field => ({ type: 'color', label });

const palette = obj('Palette', { from: color('From'), via: color('Via'), to: color('To'), accent: color('Accent') });
const SECTION_IDS = ['about', 'journey', 'originals', 'picks', 'skills', 'moments', 'story'];

export const SCHEMA: Record<PortfolioKey, { title: string; hint: string; field: Field }> = {
  profile: {
    title: 'Profile',
    hint: 'Name, intro, contact links, resume PDF and portrait images.',
    field: obj('Profile', {
      fullName: text('Full name'),
      displayName: text('Display name'),
      firstName: text('Big title (e.g. OM PANDIT)'),
      seriesTag: text('Series tag'),
      originalLabel: text('Studio card label'),
      role: text('Role'),
      tagline: strings('Tagline chips'),
      intro: text('Intro paragraph', { multiline: true }),
      location: text('Location'),
      email: text('Email'),
      links: obj('Links', { linkedin: text('LinkedIn URL'), github: text('GitHub URL') }),
      resumePdf: { type: 'file', label: 'Resume PDF', accept: 'application/pdf', help: 'Uploaded to Cloudinary. Uploading a new file deletes the old one when you Save.' },
      portrait: obj('Portrait', {
        src: { type: 'file', label: 'Main portrait (hero, intro)', accept: 'image/png,image/jpeg,image/webp' },
        about: { type: 'file', label: 'About-section image', accept: 'image/png,image/jpeg,image/webp' },
        cutout: { type: 'file', label: 'Profile-selector cut-out', accept: 'image/png,image/jpeg,image/webp' },
        alt: text('Alt text'),
      }),
      interests: strings('Interests'),
    }),
  },
  seo: {
    title: 'SEO / AEO / GEO',
    hint: 'Search-engine, answer-engine and AI-engine optimisation. Drives <head> tags, sitemap.xml, robots.txt, llms.txt and structured data.',
    field: obj('SEO', {
      siteUrl: text('Site URL', { placeholder: 'https://yourdomain.com', help: 'Your live domain, no trailing slash. REQUIRED for canonical URL, sitemap and structured data to be correct.' }),
      siteName: text('Site name', { max: 60 }),
      title: text('Page title (<title>)', { max: 60, help: 'Aim for 50–60 characters. Put "Your Name + role + main skills" here.' }),
      description: text('Meta description', { multiline: true, max: 160, help: 'Aim for 140–160 characters. Say who you are, what you do and a call to action.' }),
      keywords: strings('Keywords', 'Your name, role, skills, city — one per line.'),
      author: text('Author'),
      locale: text('Open Graph locale', { placeholder: 'en_IN' }),
      language: text('Language code', { placeholder: 'en' }),
      robots: obj('Crawling', {
        indexing: { type: 'select', label: 'Search indexing', options: ['index', 'noindex'] },
        followLinks: { type: 'select', label: 'Follow links', options: ['follow', 'nofollow'] },
        aiCrawlers: { type: 'select', label: 'AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…)', options: ['allow', 'block'] },
      }),
      social: obj('Social sharing (Open Graph / Twitter)', {
        ogTitle: text('Share title', { max: 70, help: 'Leave empty to reuse the page title.' }),
        ogDescription: text('Share description', { multiline: true, max: 200, help: 'Leave empty to reuse the meta description.' }),
        ogImage: { type: 'file', label: 'Share image (1200×630)', accept: 'image/png,image/jpeg,image/webp', help: 'Uploaded to Cloudinary. 1200×630 px works best.' },
        ogImageAlt: text('Share image alt text'),
        twitterCard: { type: 'select', label: 'Twitter / X card', options: ['summary_large_image', 'summary'] },
        twitterHandle: text('Twitter / X handle', { placeholder: '@yourhandle' }),
      }),
      verification: obj('Search-console verification (paste the code only)', {
        google: text('Google Search Console'),
        bing: text('Bing Webmaster Tools'),
        yandex: text('Yandex Webmaster'),
      }),
      analytics: obj('Analytics', { googleAnalyticsId: text('Google Analytics ID', { placeholder: 'G-XXXXXXXXXX' }) }),
      person: obj('Person (structured data / knowledge graph)', {
        jobTitle: text('Job title'),
        alternateNames: strings('Alternate names / spellings', 'e.g. full legal name, nicknames people search for.'),
        sameAs: strings('Profile URLs (sameAs)', 'LinkedIn, GitHub, X, LeetCode, YouTube… one URL per line. Helps Google and AI link your identity.'),
        knowsAbout: strings('Skills / topics (knowsAbout)'),
        worksFor: text('Employer / organisation'),
        alumniOf: text('University / college'),
        city: text('City'),
        region: text('State / region'),
        country: text('Country code', { placeholder: 'IN' }),
      }),
      answerSummary: text('Answer summary (for AI / GEO)', { multiline: true, max: 400, help: '2–3 factual sentences answering "Who is <you>?". AI assistants quote this. Written in third person.' }),
      faqs: list('FAQ (for AEO)', obj('FAQ', { question: text('Question'), answer: text('Answer', { multiline: true }) }), 'question'),
    }),
  },
  education: {
    title: 'Education',
    hint: 'Shown in About and on the resume sheet.',
    field: list('Education', obj('Entry', { school: text('School'), place: text('Place'), degree: text('Degree'), period: text('Period'), score: text('Score') }), 'school'),
  },
  experience: {
    title: 'Experience',
    hint: 'Work / training experience.',
    field: list('Experience', obj('Entry', { company: text('Company'), role: text('Role'), place: text('Place'), period: text('Period'), points: strings('Bullet points') }), 'company'),
  },
  projects: {
    title: 'Projects (Originals)',
    hint: 'Each project is an Original. Leave GitHub empty to hide the button.',
    field: list(
      'Projects',
      obj('Project', {
        id: text('ID (url-safe, unique)'),
        title: text('Title'),
        year: text('Year'),
        genre: text('Genre line'),
        logline: text('Logline', { multiline: true }),
        stack: strings('Tech stack'),
        build: strings('What I built (paragraphs)'),
        features: strings('Features'),
        metrics: list('Metrics', obj('Metric', { value: text('Value'), label: text('Label') }), 'value'),
        link: text('Live project link', { optional: true, placeholder: 'https://my-project.com', help: 'Optional. Shows a "Live Project" button on the card and inside the project page.' }),
        github: text('GitHub URL', { optional: true }),
        image: { type: 'file', label: 'Project image', accept: 'image/png,image/jpeg,image/webp', optional: true, help: 'Optional. Uploaded to Cloudinary. If empty, the generated poster art with the motif below is used.' },
        palette,
        motif: { type: 'select', label: 'Poster motif (used when there is no project image)', options: [...MOTIFS] },
      }),
      'title',
    ),
  },
  achievements: {
    title: 'Achievements',
    hint: 'Moments section.',
    field: list('Achievements', obj('Achievement', { id: text('ID (unique)'), title: text('Title'), org: text('Organisation'), detail: text('Detail', { multiline: true }), laurel: text('Laurel text'), link: text('Link', { optional: true }) }), 'title'),
  },
  certifications: {
    title: 'Certifications',
    hint: 'Certificates with proof links.',
    field: list('Certifications', obj('Certification', { issuer: text('Issuer'), name: text('Name'), link: text('Link') }), 'name'),
  },
  skillCategories: {
    title: 'Skills',
    hint: 'Categories and the skills inside them. "Mono" is the 1–2 letter badge.',
    field: list(
      'Categories',
      obj('Category', {
        id: text('ID (unique)'),
        title: text('Title'),
        subtitle: text('Subtitle'),
        skills: list('Skills', obj('Skill', { name: text('Name'), mono: text('Mono (1–2 letters)'), note: text('Note', { optional: true }) }), 'name'),
      }),
      'title',
    ),
  },
  skillEvidence: {
    title: 'Skill evidence',
    hint: 'Shown when a skill card is hovered: where that skill appears on the resume.',
    field: list('Evidence', obj('Skill', { skill: text('Skill name (must match exactly)'), items: strings('Evidence lines') }), 'skill'),
  },
  seasons: {
    title: 'Journey (Seasons)',
    hint: 'Seasons and their episodes.',
    field: list(
      'Seasons',
      obj('Season', {
        number: text('Season number'),
        title: text('Title'),
        period: text('Period'),
        synopsis: text('Synopsis', { multiline: true }),
        episodes: list('Episodes', obj('Episode', { code: text('Code (S01 E01)'), title: text('Title'), description: text('Description', { multiline: true }), tags: strings('Tags'), runtime: text('Runtime / period'), palette }), 'title'),
      }),
      'title',
    ),
  },
  topPicks: {
    title: 'Top Picks',
    hint: 'The Top 10 rail.',
    field: list('Top picks', obj('Pick', { label: text('Label'), title: text('Title'), detail: text('Detail'), palette }), 'title'),
  },
  introSlides: {
    title: 'Play Intro slides',
    hint: 'Slides of the "Play Intro" reel.',
    field: list('Slides', obj('Slide', { kicker: text('Kicker'), title: text('Title'), lines: strings('Lines'), chips: strings('Chips') }), 'title'),
  },
  viewerProfiles: {
    title: 'Viewer profiles',
    hint: 'The "Who is watching?" profiles. IDs are fixed; order = section order for that viewer.',
    field: list(
      'Profiles',
      obj('Profile', {
        id: { type: 'select', label: 'ID', options: ['sushmita', 'recruiter', 'developer', 'creative'] },
        name: text('Name'),
        blurb: text('Blurb'),
        color: color('Colour'),
        order: { type: 'list', label: 'Section order', item: { type: 'select', label: 'Section', options: SECTION_IDS } },
      }),
      'name',
    ),
  },
};

export const SECTION_KEYS = Object.keys(SCHEMA) as PortfolioKey[];

export function emptyValue(f: Field): unknown {
  switch (f.type) {
    case 'text':
    case 'file':
      return '';
    case 'color':
      return '#000000';
    case 'select':
      return f.options[0];
    case 'strings':
    case 'list':
      return [];
    case 'object':
      return Object.fromEntries(Object.entries(f.fields).map(([k, v]) => [k, emptyValue(v)]));
  }
}

const MAX_STR = 20_000;

/** Coerces `v` into the exact shape of `f`. Unknown keys are dropped, wrong types fall back to empty. */
export function sanitize(f: Field, v: unknown): unknown {
  switch (f.type) {
    case 'text':
    case 'file':
      return typeof v === 'string' ? v.trim().slice(0, MAX_STR) : typeof v === 'number' ? String(v) : '';
    case 'color':
      return typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v.trim()) ? v.trim() : '#000000';
    case 'select':
      return typeof v === 'string' && f.options.includes(v) ? v : f.options[0];
    case 'strings':
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, MAX_STR)).filter(Boolean) : [];
    case 'list':
      return Array.isArray(v) ? v.slice(0, 500).map((x) => sanitize(f.item, x)) : [];
    case 'object': {
      const src = v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
      const out: Record<string, unknown> = {};
      for (const [k, sub] of Object.entries(f.fields)) {
        const val = sanitize(sub, src[k]);
        if ((sub.type === 'text' || sub.type === 'file') && sub.optional && val === '') continue;
        out[k] = val;
      }
      return out;
    }
  }
}

/** Season numbers are numeric in the site data. */
export function finalize(key: PortfolioKey, data: unknown): unknown {
  // The site needs at least one viewer profile to render.
  if (key === 'viewerProfiles' && Array.isArray(data) && data.length === 0) return defaultPortfolio.viewerProfiles;
  if (key === 'seasons' && Array.isArray(data)) {
    return data.map((s: Record<string, unknown>, i) => ({ ...s, number: Number(s.number) || i + 1 }));
  }
  return data;
}
