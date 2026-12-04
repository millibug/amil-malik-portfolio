# amiljmalik.com

Amil Malik's portfolio and design system. Astro (static) + React islands, hosted on Cloudflare Workers static assets, deployed by Workers Builds on push.

## Where things live
- `tokens/tokens.json`: design tokens, the master copy. `npm run tokens` writes `src/styles/tokens.css` (generated, never edit).
- `content/`: all copy as Markdown/JSON. Copy edits happen here only.
- `src/components/`: React components (Storybook stories beside them, from milestone 1).
- `src/pages/`: Astro pages. Layout only, no copy.
- `content/site.json`: site settings (contact, case order, button labels). `content/screens.json`: screenshots per case. `content/briefs/`: one file per company brief.
- `legacy/caseStudies.ts`: copy from the old Next.js scaffold (commit 8c2e259), to superseded by `content/` from milestone 2.

## Read first
- `docs/decisions.md`: agreed positioning, page structure, animated Cue, demo, tracking, launch plan.
- Design system reference: https://claude.ai/artifact/8dSB47YKrGnWXcSCftMMqp (tokens here are the master copy).

## Rules
- British English. No em dashes. Plain, short sentences. Real numbers only; never invent facts.
- Brand: black, white, grey; violet only for the cue mark, Why notes and links. One cue word per screen.
- Small edits, not rewrites. Change only what was asked.
- Every milestone: build a low-fidelity prototype and get Amil's sign-off before building the real thing.
- Work on a branch; Amil signs off with "publish", then merge to `main` (live).
- Every link Amil shares carries `?src=`.

## SEO
- Every page: own title and description (written as the decision it answers), canonical on https://www.amiljmalik.com, generated preview image (Ink theme, its cue word).
- Person structured data on home (name, Lead Product Designer, LinkedIn, GitHub, topics); case studies get Article data and a plain-English summary up top.
- noindex: /for/* briefs, preview and workers.dev addresses. Sitemap, robots.txt and llms.txt generated at build.
- Alt text on every screenshot. Fonts self-hosted. Old Squarespace URLs get 301 redirects at launch.

## Milestones
0 accounts and hosting · 1 tokens, Storybook, components (incl. animated Cue) · 2 copy · 3 pages · 4 demo · 5 tracking · 6 launch, redirects, domain · 7 after launch
