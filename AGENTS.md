<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Naidrahiqa — Project Agent Guide

## Overview

Personal portfolio + school project showcase for Faqih Ardian Syah. Built with Next.js 16 + TypeScript + Tailwind v4 + Supabase (free tier). Deployed on Vercel.

- **Public name**: FAQIH ARDIAN SYAH (full name in hero), "Naidrahiqa" is the nickname/brand
- **Contact email**: faqihardiansyah89@gmail.com
- **Admin email**: naidrahiqa@naidra.dev (RLS-protected)

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16.3.0 (`src/` dir, typed routes via `PageProps<>`) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS v4 + `@tailwindcss/typography` |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (email magic link, rate-limited) |
| Storage | Supabase Storage (`media` bucket, public) |
| UI | lucide-react icons, custom admin components |
| Content | react-markdown + remark-gfm (markdown rendering) |
| PDF | pdfjs-dist (certificate preview) |

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=https://kcensjxxnvoyacepzbqs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_glGSfw_DWk1W2LGVKiGvnA_qOxTzvWT
ADMIN_EMAIL=naidrahiqa@naidra.dev
```

## Project Structure

```
src/
├── app/
│   ├── (public)/           # Public pages (no layout wrapper)
│   │   ├── page.tsx        # Homepage (hero, featured projects, achievements)
│   │   ├── about/page.tsx  # About page (dynamic sections from DB)
│   │   ├── contact/page.tsx # Contact page
│   │   └── projects/       # Project showcase
│   │       ├── page.tsx             # All projects (school tabs + personal grid)
│   │       ├── [slug]/page.tsx      # Project detail (blog-style layout)
│   │       └── school/[class]/      # Class pages
│   │           ├── page.tsx         # Subject cards for that class
│   │           └── [subject]/page.tsx # Projects filtered by subject
│   ├── admin/
│   │   ├── login/page.tsx  # Magic link login
│   │   └── (panel)/        # Admin layout (sidebar + toast provider)
│   │       ├── layout.tsx           # AdminSidebar + LogoutButton + ToastProvider
│   │       ├── page.tsx             # Dashboard (stats)
│   │       ├── projects/            # Project CRUD
│   │       ├── achievements/        # Achievement CRUD
│   │       ├── about/page.tsx       # About sections editor
│   │       ├── contacts/page.tsx    # Contacts editor
│   │       └── profile/page.tsx     # Profile editor
│   ├── admin/              # Admin API routes (RLS-protected)
│   │   └── github/sync/    # GitHub repo metadata sync (runs the GitHub fetch)
│   └── contact/            # Contact form email API (Resend)
├── components/
│   ├── admin/              # Admin UI components
│   │   ├── ui.tsx          # Button, Card, Input, Label, Select, TextArea, StatusPill
│   │   ├── AdminSidebar.tsx # Client sidebar with active route highlighting
│   │   ├── Toast.tsx       # Toast notification system (context provider)
│   │   ├── ProjectForm.tsx # Sectioned form (section data in project-form-data.ts)
│   │   ├── MediaGallery.tsx # Media items with preview, reorder, type hints
│   │   ├── FileUpload.tsx  # Upload or paste URL (Drive/Supabase)
│   │   ├── VideoFields.tsx # Hero video URL + type selector
│   │   ├── LayoutPreview.tsx # Wireframe previews for layout options
│   │   ├── FeaturedToggle.tsx # Star toggle for featured projects
│   │   ├── DeleteButton.tsx # Delete with confirmation (shows item name)
│   │   └── LogoutButton.tsx
│   ├── Navbar.tsx, Footer.tsx # Site chrome (wordmark, nav, no decorative glyphs)
│   ├── cards.tsx           # ProjectCard, RepoCard, AchievementBadge
│   ├── LanguageBar.tsx     # Stacked repo language bar
│   ├── GitHubOverview.tsx  # GitHub stats + language mix
│   ├── RepoFacts.tsx       # Repo metadata panel (license, release, commit)
│   ├── CopyClone.tsx       # Copyable git clone command
│   ├── ProjectLayout.tsx   # Layout renderer (5 layout variants)
│   ├── ProjectGallery.tsx  # Gallery with lightbox, video embed, LinkCards
│   ├── ImageLightbox.tsx   # Full-size image modal
│   ├── BrandIcon.tsx       # Social media icons
│   ├── ContactForm.tsx     # Contact form with Resend email
│   ├── TextScramble.tsx    # One-shot hero name decode (respects reduced motion)
│   ├── Counter.tsx         # Count-up stat number (respects reduced motion)
│   └── ScrollReveal.tsx    # Scroll animation wrapper (respects reduced motion)
├── lib/
│   ├── types.ts            # All TypeScript interfaces
│   ├── utils.ts            # cn(), slugify(), resolveImageUrl(), detectVideoType()
│   ├── github.ts           # GitHub API fetch + slug/topic helpers (unit tested)
│   ├── github.test.ts      # Vitest tests for github.ts
│   ├── utils.test.ts       # Vitest tests for utils.ts
│   ├── admin.ts            # requireAdmin() - fail-closed RLS check
│   ├── admin-fields.ts     # Field whitelists for PUT validation
│   ├── api.ts              # dbError() helper
│   └── supabase/
│       ├── client.ts       # Browser Supabase client
│       └── server.ts       # Server Supabase client
└── supabase/
    └── migrations/         # 001-021 (run in order in Supabase SQL Editor)

Root extras: `vitest.config.mts` (test runner), `design/` (FigCraft reference
boards: 01 Hero, 02 Projects, 03 Tokens - design source, not code).
```

## Key Patterns

### Authentication & Security
- Admin access: `requireAdmin()` in `src/lib/admin.ts` — checks `ADMIN_EMAIL` env var (fail-closed)
- RLS policies: all writes require auth + matching email
- API routes validate fields against whitelists in `admin-fields.ts`
- Storage cleanup runs on project/achievement delete
- Slug uniqueness enforced on create/update (409 conflict)

### Image/Video Handling
- `resolveImageUrl()` in `src/lib/utils.ts` handles:
  - Bare filenames from FileUpload → Supabase Storage URL
  - `media/...` paths → Supabase Storage URL
  - Google Drive URLs → `lh3.googleusercontent.com/d/FILE_ID=s0`
  - Regular HTTP URLs → pass-through
- `detectVideoType()` auto-detects YouTube/Drive/storage from URL
- FileUpload component: upload to Supabase Storage or paste URL (auto-converts Drive links)

### Project Layouts (5 variants)
- `video-focus` — main video center, content + gallery below
- `gallery-first` — image grid top, text below
- `text-first` — content leads, media supports
- `cover-hero` — full-width cover with overlay text
- `masonry` — Pinterest-style image grid

### Admin Form UX
- ProjectForm is a single page with 3 collapsible sections (Story & Content / Details & Layout / Media & Gallery); each has a sticky header with a live summary, and the pill nav on top jumps to a section (expanding it if collapsed). No tab switching, nothing hidden
- Universal presets: "Struktur Tugas Universal (4 Poin)" (points mode) and the "Universal (Any Project)" story template. Task-specific presets (Pancasila, TKJ, Observation) were removed - do not reintroduce one-off hardcodings
- Ctrl+S saves from anywhere on the form (global keydown + textarea handler)
- Unsaved changes warning via `beforeunload` + cancel confirmation
- Media: FileUpload does real drag & drop, VideoFields auto-detects the video type from the URL and shows a preview, MediaGallery auto-switches media type when a YouTube/Drive URL is pasted, single Add button
- Toast notifications for success/error feedback
- Breadcrumb navigation on edit pages
- Delete confirmations show item name

### Class/Subject Hierarchy
```
/projects → class cards (X, XI, XII)
  → /projects/school/xii → subject cards (Produktif TKJ, etc.)
    → /projects/school/xii/produktif-tkj → individual project cards
```

## Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build (verify after changes)
npm run lint     # ESLint (expect 6 intentional <img> warnings in admin/markdown)
npm test         # Vitest unit tests (36 tests in src/lib)
```

## GitHub Repo Sync (personal projects)

Personal projects mirror the live repos of github.com/naidrahiqa:

- `src/lib/github.ts` fetches the GitHub API (pagination, profile, rate limit, per-repo languages, latest release, latest commit) and builds slugs; `src/lib/github-meta.ts` holds the client-safe helpers (language breakdown, size formatting)
- `repo_*` columns on `projects` (migrations 021 + 022) store the synced metadata, including `repo_languages`, `repo_license`, `repo_open_issues`, `repo_size_kb`, `repo_release_*`, `repo_last_commit*`, and `repo_synced_at`
- `github_profile` (migration 022) stores the profile snapshot: public repos, followers, member since
- `POST /api/admin/github/sync` (admin, RLS-protected) runs the sync from the admin dashboard
- Enrichment is budget-aware: languages for every repo first, then releases, then commits. With `GITHUB_TOKEN` (5000 req/h) all three run; without it the public 60 req/h limit still allows a partial sync
- Public pages: `/projects` renders a GitHub overview (repo count, stars, forks, language mix) and `RepoCard` with stacked language bars, license, release, and issue counts; `/projects/[slug]` shows a `RepoFacts` panel, live demo link, latest release, last commit, and a copyable clone command
- After changing sync logic: `npm test`, then trigger **Sync GitHub** in the admin panel (local dev has no env, sync is verified in production)

## Email (Resend)

- API route: `src/app/api/contact/route.ts`
- Sends to: `faqihardiansyah89@gmail.com` (reply-to: user's email)
- Env var: `RESEND_API_KEY` (set in Vercel dashboard)
- Sender is `onboarding@resend.dev` (Resend test mode: only delivers to the email verified on the Resend account; switch to a verified domain for a real from-address)
- `resend.emails.send()` returns `{ error }` instead of throwing, so the route checks the returned error and replies 502 on failure (the form surfaces the message)
- Rate limit: 3 requests/minute/IP; inputs are length-checked and HTML-escaped
- Free tier: 100 emails/day
- Contact form: `src/components/ContactForm.tsx`
- Contact page: `src/app/contact/page.tsx` (form + social links)

## Migrations

Run in order in Supabase SQL Editor. Never modify a migration after it's been applied — create a new one.

| # | Purpose |
|---|---------|
| 001-006 | Core tables (profile, about, contacts, projects, achievements, posts) |
| 007 | Featured column for projects |
| 008 | Layout column for projects |
| 009 | `replace_project_media` RPC (SECURITY INVOKER, atomic media update) |
| 010 | `sort_order` for projects (reorder in admin) |
| 011 | `now_playing` table (player was later removed from UI) |
| 012-014, 016-020 | Content data: GitHub repo seeds, focus/biography updates, school + project enrichment |
| 015 | `language` column for projects |
| 021 | `repo_*` metadata columns for GitHub sync (repo_stars, repo_forks, repo_topics, ...) |
| 022 | GitHub enrichment: per-repo languages/license/release/commit columns + `github_profile` table |
| 023 | Jurnal PKL Minggu 1 & 2: isi catatan + galeri foto dari Drive (link lh3 otomatis) |
| 024 | Jurnal PKL: kartu Perkenalan (video Drive) + foto disisipkan per hari di dalam isi, layout `text-first` |
| 025 | Jurnal PKL: foto isi pakai `=w1600` dan cover `=w800` (dari sebelumnya `=s0` ukuran asli) |
| 026 | Bersihkan placeholder: cover Perkenalan, tagline profil, dan 3 featured project yang punya cover |
| 027 | ColorOS 16, Jurnal PKL Minggu 3, IONIC 2026 |
| 028 | Jurnal PKL Minggu 3: foto Jumat (Day 5) |
| 029 | Jurnal PKL Minggu 4 (21 - 24 Desember 2026) |

## Conventions

- **File naming**: kebab-case for files, PascalCase for components
- **Admin components**: go in `src/components/admin/`
- **Public components**: go in `src/components/`
- **API routes**: under `src/app/api/admin/` with field validation
- **No comments** in code unless explicitly requested
- **Tailwind classes**: use `cn()` utility for conditional classes
- **Types**: all in `src/lib/types.ts`, exported as interfaces
- **Errors**: use `dbError()` from `src/lib/api.ts` for API errors, `toast()` for UI errors

## Design Skills (taste-skill)

Anti-slop frontend framework installed via `npx skills add Leonxlnx/taste-skill`.

**Load these skills when working on public-facing UI (homepage, about, contact, project detail):**

| Skill | Use When |
|-------|----------|
| `design-taste-frontend` | Landing pages, portfolios, redesigns. Primary anti-slop skill. |
| `high-end-visual-design` | Premium/polished UI surfaces |
| `minimalist-ui` | Editorial product UI |
| `redesign-existing-projects` | Improving existing codebases (audit-first) |
| `image-to-code` | Image-first pipeline for website implementation |

**Core rules from taste-skill:**
- **Brief inference first**: read page kind, vibe, audience before coding
- **Three dials**: `DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY` (set per page)
- **Anti-default**: no AI-purple gradients, no centered hero over dark mesh, no three equal cards, no Inter as default font
- **Em-dash ban**: `—` and `–` completely forbidden, use hyphen `-` only
- **Typography**: prefer Geist/Satoshi/Cabinet Grotesk over Inter. Serif only for editorial/luxury briefs.
- **Color**: max 1 accent, no generic AI purple glow. Neutral bases (Zinc/Slate/Stone) with high-contrast accents.
- **Layout**: grid over flex-math, `min-h-[100dvh]` not `h-screen`, no 3-column equal feature cards
- **Motion**: use `motion/react` not `framer-motion`. GSAP for scroll-hijack only. Never `window.addEventListener('scroll')`.
- **Icons**: prefer Phosphor/HugeIcons/Radix/Tabler. lucide-react only if explicitly asked.
- **Pre-Flight Check**: run the full checklist (Section 14) before shipping any public page.

Full skill file: `.agents/skills/design-taste-frontend/SKILL.md`

### Public homepage composition (as of 2026-11-13)

Hero is deliberately minimal: name lockup (`FAQIH ARDIAN` / `SYAH`, two lines,
`clamp(2.25rem,6vw,3.75rem)`, no faded line) + two CTAs + a hairline stat list
(Repositories / Projects / Certificates, `Counter` with real DB totals). No
eyebrow, no description paragraph, no skill chips, no side panel, no image.

**User-rejected "AI slop" patterns (do not reintroduce):** section-number
eyebrows (`01 About`), version badges (`VER 2.6`), `✦` sparkle glyphs, emoji as
icons, multi-color decorative dots, poetic micro-copy (`Deep in low-level
systems.`), skill chips/tags, hero paragraphs, `Case study` labels on empty
repo cards, gradient accent bars, `border-2` brutalist leftovers. Keep one
accent, hairline borders, real data over filler.

## Changes Log

### 2026-12-26
- Added PKL journal Week 4 (`supabase/migrations/029_pkl_week4.sql`): stand & banner Taman Bhinneka, videotron operator at GIK UGM, JB/slack/link budgeting, 4 Drive photos inline, latest journal entry sort_order 114
- Markdown content images keep their natural aspect ratio (portrait photos no longer cropped to 16:9) with a 720px max height

### 2026-12-20
- Whole public UI aligned to `design/naidrahiqa-ui-v2.figcraft` (Geist + Geist Mono, paper palette, hairline borders, pill nav/controls, 16px cards, soft reveal motion): homepage, about, contact, projects hub, project detail, achievements, school class/subject/PKL pages, 404 and error screens
- UI v2 board switched to Geist/Geist Mono and ambient blob frames removed; rejected Field Manual artifacts deleted
- Project detail parses `## Detail` bullets and `## Link` markdown into hairline fact grid and 2-column link rows (`src/lib/project-content.ts`), plus sticky mobile action bar
- Loading skeletons rebuilt for about, projects, project detail, and school routes to match v2 wireframes
- Precision pass against board 08/07: About header/card/stats/bio/Currently/Language mix/Explore geometry, `F` avatar initial, zeroed prose paragraph margins, footer content-width divider with mono copyright, centered 512x38 nav pill, flat background (removed CursorGlow, ScrollProgress, grid-bg, noise), language palette tuned to board
- Precision pass against boards 01-05: Home hero/aside/specs/About/Stack/Featured cards/repos/Field notes/Achievements/CTA geometry, Projects hub header/classes/PKL banner/GitHub overview/filter grid, Project detail header/cover/build sections/detail card/link grid, mobile Home and mobile Detail (nav placement, sticky action bar, detail heading hidden on mobile); Contact textarea block fix and footer flow; dark mode fixed for Currently and CTA surfaces (contrast scan 0 issues on public pages)
- Tests: 77 passed; lint 0 errors (7 intentional `<img>` warnings)

### 2026-12-12
- PKL journal completed: intro card, weekly entries, inline photos per day (`text-first`), image sizing via migrations 023-025
- Placeholder cleanup (migration 026): intro cover replaced with a real photo, profile tagline filled in, featured projects switched to three school projects with covers
- Homepage stats no longer double count: `Repositories` + `School projects` + `Certificates` instead of `Projects` (which already included repos)
- `ProjectThumb` fallback redesigned: cover-less projects get a hairline grid panel with repo name and language chip instead of a giant letter
- School pages list PKL once: the journal banner stays, duplicate `PKL` subject row removed; class counts exclude journal entries
- PKL promoted: `Journal` link in navbar (longest-prefix active state), `Field notes` block on the homepage with the 3 latest entries
- About page: real stat row (repos / school projects / certificates / journal notes), language mix from synced repo metadata, and link cards to work, journal, and certificates
- `/projects` repos paginate 9 at a time with `Show N more` / `Show less`, cutting mobile page height from ~9,700px to ~4,300px

### 2026-11-21
- GitHub sync enrichment: migration 022 adds `repo_languages`, `repo_license`, `repo_open_issues`, `repo_size_kb`, `repo_created_at`, `repo_default_branch`, `repo_release_*`, `repo_last_commit*`, `repo_synced_at`, plus the `github_profile` table
- `src/lib/github.ts`: profile + rate-limit fetches, budget-aware per-repo enrichment (languages, latest release, latest commit), `GitHubApiError`, homepage/license normalization, size formatting, clone URLs; pure helpers split into `src/lib/github-meta.ts` so client components stay fetch-free
- Sync route: fresh `no-store` fetches, rate-limit-aware budget with reserve, partial enrichment preserved on skipped fields, profile upsert, actionable rate-limit errors, sync warnings
- Public UI: `GitHubOverview` stats + language mix on `/projects`, `LanguageBar` on repo cards, `RepoFacts` panel (license, branch, issues, size, release, last commit, clone copy) and live demo link on repo detail pages
- Admin: sync toast reports enriched count, projects header shows last GitHub sync time
- Tests: 56 Vitest tests (20 new) covering language breakdown, normalization, releases, commits, enrichment budgets, and partial failures

### 2026-11-13
- Admin form overhaul: replaced the 3 tabs with one page of collapsible sections (sticky headers with live summaries, pill nav jumps to a section, nothing hidden); universal story template + "Struktur Tugas Universal" point preset replace the hardcoded Pancasila/TKJ/Observation presets; global Ctrl+S save; emoji removed from admin UI
- Media UX: FileUpload drag & drop, VideoFields auto-detect + preview, MediaGallery single add button and auto type switch on URL paste
- GitHub sync: `repo_*` metadata columns (migration 021), `src/lib/github.ts` with Vitest tests, admin **Sync GitHub** action; `/projects` shows 23 repos with language/forks/topics
- Test setup: Vitest 5.1 (`vitest.config.mts`), 36 tests covering `lib/` helpers
- Fixed zeroed homepage/dashboard counters (count queries returned null; derive from row length)
- Anti-slop sweep across public UI: removed section numbers, version badge, emoji icons, rainbow dots, locale strip, `Case study` labels, `border-2` leftovers
- Hero stripped to name + two CTAs + hairline stats; deleted `SkillTags.tsx`, removed "Currently" panel, hero description and `profiles` fetch
- Removed `✦` glyphs from navbar/footer, eyebrow from hero, footer tagline
- `Counter`, `TextScramble`, `ScrollReveal` now respect `prefers-reduced-motion`
- Contact API now reports Resend delivery failures (502 instead of false success)

### 2026-09-10
- Removed NowPlaying music player from homepage + admin sidebar
- Added SkillTags: interactive scattered skill cards (Networking, Kernel Dev, IoT, CTF) with per-card colors, chaotic float animation, click to collect
- Added hero right panel: "Currently" glass card (Linux Kernel, IoT, Exploit Dev, Reading) - desktop only
- Added diagonal motif background pattern
- Added contact form with Resend email integration (`/api/contact`)
- Fixed contacts delete in admin panel (was using RPC that didn't support deletes)
- Fixed redundant padding (sections had px-5 that stacked with layout px-5)
- Badge text: "TKJ Student" changed to "Networking"
- Added `resend` package dependency

### Environment Variables (add to Vercel)
```
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx  # From resend.com
```
