# amiljmalik.com

Amil Malik's portfolio and design system. Astro (static) + React islands, hosted on Cloudflare Workers static assets, deployed by Workers Builds on push.

## Where things live
- `tokens/tokens.json`: design tokens, the master copy. `npm run tokens` writes `src/styles/tokens.css` (generated, never edit).
- `content/`: all copy as Markdown/JSON. Copy edits happen here only.
- `src/components/`: React components (Storybook stories beside them, from milestone 1).
- `src/pages/`: Astro pages. Layout only, no copy.
- `legacy/caseStudies.ts`: copy from the old Next.js scaffold (tag `nextjs-scaffold`), to reuse in milestone 2.

## Rules
- British English. No em dashes. Plain, short sentences. Real numbers only; never invent facts.
- Brand: black, white, grey; violet only for the cue mark, Why notes and links. One cue word per screen.
- Small edits, not rewrites. Change only what was asked.
- Work on a branch; Amil signs off with "publish", then merge to `main` (live).
- Every link Amil shares carries `?src=`.

## Milestones
0 accounts and hosting · 1 tokens, Storybook, components · 2 copy · 3 pages · 4 demo · 5 tracking · 6 launch, redirects, domain · 7 after launch
