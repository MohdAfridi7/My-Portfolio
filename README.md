# OM PANDIT — THE SERIES

A cinematic, streaming-inspired portfolio for **Om Pandit Dasari**: Full-Stack Developer and B.Tech AI & ML student.
Every section is an episode, every project is an Original, and the whole site plays like a series.

> A personal portfolio with a fictional streaming-platform look. It is not affiliated with Netflix or any other streaming service and uses none of their logos.

## Run it locally

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Open the URL Next.js prints (usually http://localhost:3000).

Production build:

```bash
npm run build
npm run start
```

The static site is written to `dist/` and can be deployed as-is to Vercel, Netlify, GitHub Pages or any static host.

## Updating the content

**All content lives in one file: [`src/data/portfolio.ts`](src/data/portfolio.ts).** It was generated from the resume, and every component reads from it.

| To change… | Edit |
| --- | --- |
| Name, intro, email, LinkedIn, GitHub | `profile` |
| A project, or a new one | `projects` (add an object; it appears in Originals, the overlay, the resume sheet and the counts) |
| Achievements / certifications | `achievements`, `certifications` |
| Skills and their "where it's used" notes | `skillCategories`, `skillEvidence` |
| Seasons and episodes (My Journey) | `seasons` |
| Top 10 row | `topPicks` |
| ▶ Play Intro highlight reel | `introSlides` |
| Profile order (Recruiter / Developer / Creative) | `viewerProfiles` |
| Opening studio card text | `profile.originalLabel` |

**Resume:** replace `public/assets/Om Pandit_Dasari_Resume.pdf`.

**Photo:** replace `pic1.jpeg` (high-res photo) and `pic.png` (background-removed cutout with the same framing), then run:

```bash
npm run images
```

This rebuilds the responsive WebP portraits and the social share image in `public/assets/`.

## What's inside

```
src/
  data/portfolio.ts        ← single source of truth (from the resume)
  App.tsx                  ← stages: opening → profile select → home; overlays
  components/
    OpeningSequence        ← black → studio card → OM PANDIT → THE SERIES → portrait → ▶ PLAY
    ProfileSelector        ← "Who's watching?" (changes section order only)
    Navbar                 ← hide-on-scroll nav, profile switcher, mobile menu
    Hero                   ← billboard: parallax portrait, particles, light streaks, floating chips
    PlayIntro              ← ▶ Play Intro: zoom into portrait → highlight reel (pause, ← →, tap zones)
    ContinueWatching       ← cards with real "watched" progress bars
    About                  ← The Pilot
    Seasons / EpisodeCard  ← My Journey as seasons and episodes
    Originals / ProjectCard← pinned horizontal sequence on desktop, swipe rail on touch
    ProjectModal           ← full-screen project overlay with a shared-element transition
    TopPicks               ← Top 10-style row
    Skills                 ← skill genres; each card shows where the skill appears
    Achievements           ← award-poster cards + certification rail (links to credentials)
    ResumeViewer/ResumeModal ← designed resume sheet, PDF viewer, download
    FinalCTA               ← TO BE CONTINUED… + contact links
    CustomCursor, fx.tsx   ← cursor states, magnetic buttons, 3D tilt, text reveals, particles
  hooks/                   ← Lenis smooth scroll + scroll lock, media queries, watch progress
scripts/build-images.mjs   ← portrait/share-image pipeline (sharp)
```

**Stack:** React 18, TypeScript, Next.js 6, Tailwind CSS 4, Framer Motion 11, Lenis.

## Accessibility and performance

- `prefers-reduced-motion` is respected: smooth scroll, the custom cursor, tilt, particles, grain and the pinned horizontal scroll turn off, and the opening jumps straight to its final frame.
- Hover effects only run on devices with a precise pointer. Touch devices get tap interactions and native swipe rails.
- The custom cursor appears only with a mouse or trackpad.
- Overlays close with Esc, and the highlight reel supports Space and the ← → keys.
- Portraits are responsive WebP files (25–90 KB). Overlays are code-split, and particles pause when they're off screen.

## Keyboard shortcuts

- **Opening:** Enter or Esc skips it.
- **Play Intro:** Space pauses, ← and → change slides, Esc closes.
- **Project and resume overlays:** Esc closes.

---

## Backend + Admin panel (Next.js API routes + MongoDB)

All site content (profile, projects, skills, journey, achievements, certifications, etc.) is read from MongoDB on every request
and edited from **/admin**. If the database is empty or unreachable, the site falls back to the built-in defaults in
`src/data/portfolio.ts`, so it never breaks.

### Setup
1. `cp .env.example .env.local` and fill in:
   - `MONGODB_URI` — MongoDB Atlas (free) or any MongoDB connection string
   - `MONGODB_DB` — database name (default `portfolio`)
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD` — admin login
   - `AUTH_SECRET` — 32+ random chars (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
2. `npm install && npm run dev`
3. Open http://localhost:3000/admin, sign in, pick a section, edit, **Save**. The public site updates immediately.

### How it works
| Path | Purpose |
| --- | --- |
| `GET /api/portfolio` | Public JSON of all content |
| `PUT /api/admin/portfolio/[section]` | Save one section (admin only, input is sanitised against `src/lib/schema.ts`) |
| `DELETE /api/admin/portfolio/[section]` | Reset a section to the built-in default |
| `POST /api/admin/upload` | Upload resume PDF / images (PDF, PNG, JPG, WebP, max 8 MB) — stored in MongoDB |
| `GET /api/files/[id]` | Serves uploaded files |
| `POST /api/admin/login`, `/logout` | Session via signed, httpOnly cookie (8 h), 5-attempt lockout |

Notes
- Sections are stored one document each in the `portfolio` collection; uploads in `files`.
- On Vercel, serverless request bodies are limited to ~4.5 MB, so keep uploads (resume PDF / images) under that there.
- To add a new editable field, add it in `src/data/portfolio.ts` and `src/lib/schema.ts` — the admin form is generated from the schema.

### Cloudinary (images + resume)
Every image and the resume PDF are uploaded from `/admin` to **Cloudinary** (folder `portfolio/`). Set
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` in `.env.local`.
- Replace a file → the new file is uploaded; the old one is deleted from Cloudinary when you press **Save**.
- Remove a file, delete a project/item, or reset a section → the file is deleted from Cloudinary on **Save**.
- A file used in two places is only deleted once nothing references it any more. Only files inside `portfolio/` of your own cloud are ever deleted.

### Projects
Each project has an optional **Live project link** (button on the card and inside the project page), an optional **Project image**
(shown instead of the generated poster) and a **Poster motif** (16 available).

### SEO / AEO / GEO (Admin → SEO)
Everything is generated from the database, so editing the SEO section updates the live site instantly:
`<title>`, meta description, keywords, canonical, Open Graph / Twitter cards, robots meta, Google/Bing/Yandex verification,
Google Analytics, JSON-LD (Person, WebSite, ProfilePage, BreadcrumbList, ItemList of projects, FAQPage),
`/sitemap.xml`, `/robots.txt` (with AI-crawler rules), `/llms.txt` and `/llms-full.txt`, and a server-rendered semantic copy of the content for crawlers that do not run JavaScript.
**Set Admin → SEO → Site URL to your real domain**, then submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
