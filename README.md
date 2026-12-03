# Nitin Kanzariya: Portfolio

An "engineer's notebook" portfolio built with Next.js 16, React 19, TypeScript and Tailwind CSS v4.

## Features

- **Now / case studies / How I work**: what I'm shipping, detailed case studies, and my process with real evidence.
- **Interactive architecture diagrams**: data-driven SVG (`src/data/diagrams.ts`), keyboard accessible, with a list view.
- **⌘K command palette**: jump to sections, projects and technologies, or hand a question to the assistant.
- **"Ask about me" assistant**: `/api/ask` streams answers from Google Gemini (free tier), grounded in a knowledge prompt built from the site content. Rate-limited per IP.
- **Filterable projects**: search plus category and tech filters on `/projects`, synced to the URL.
- **Static by default**: every project, case study and tech page is generated from `src/data/content.json`.
- Ink (dark) / Paper (light) themes, reduced-motion support, JSON-LD, sitemap, OG image.

## Editing content

Everything lives in `src/data/content.json`, typed by `src/lib/content.ts`. Architecture diagrams live in `src/data/diagrams.ts`.
Work done under NDA must stay anonymised; `npm run check:anon` fails the build if confidential names appear (it also runs in CI).

## Getting started

```bash
npm install
cp .env.local.example .env.local   # optional: SMTP for the contact form, GEMINI_API_KEY for the assistant
npm run dev
```

Without `GEMINI_API_KEY` the assistant shows an offline state; everything else works.

## Scripts

| script | does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` / `npm start` | production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:anon` | scan `src/`, `public/` and the README for confidential names |
