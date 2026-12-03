# Agreed decisions (3 Dec 2026)

Read before building. Change only when Amil agrees.

## Positioning
- One identity: Lead Product Designer. Line: "I design for the decision, not the screen." Under it: "AI decision tools for regulated finance."
- Readers: recruiter (60–90s, first screen), Head of Design (craft, ownership), founder (live builds, often on phone), panel engineer/PM (trade-offs, handoff).
- No role switcher on the home page. Tailoring happens only on /for/<company> briefs (noindex).

## Home page
1. Fit strip above the fold: name, title (same as CV), sector, London, available now, Download CV, Book 20 mins.
2. Hero headline with the animated Cue (below).
3. Demo invite, skippable.
4. Decision cards, in order: Kernel duplicate-merge build (built myself, live, 3 hrs), Smartbricks/Kestrel build (built myself, design system, 3.5 hrs), underwriting workbench / Launchpad (shipped, led a team). Tags describe evidence: Built myself, Shipped, Led a team.
5. More work row: Insight Analysis App, Wordings Analysis Tool. Things I'm building: Ready in 3, design harness, later-life admin.
6. How I built this: reader personas, synthetic CTA findings labelled untested, three directions dropped and why, funnel results after launch.

## Case study frame
Decision and stakes, then outcome up top. "My part" box (role, team, what I decided). Real screens full width with detail notes. Expert cue. Options chosen and dropped. What didn't work. What I'd ask you. Human vs AI split stated.

## Animated Cue (hero)
- Trigger: hover (desktop), tap (phone, small "tap" hint), keyboard focus.
- Sequence (~2s total): flood of grey mono decision fragments (generic FS questions, e.g. "Approve or refer?", "Which account is the real one?", "Is this report current?", "14 tabs open", "22 fields to check", "Unread: 40-page PDF") → clarity frame: "[ ONE DECISION ] Approve or refer?" with the cue "The auditor doubts it can keep trading" highlighted, line "Everything else falls away. That's the job." and link "Try it yourself (40 secs)" → returns to rest. Leaving cancels.
- Fit strip stays visible throughout. prefers-reduced-motion: simple fade, no flood. Only motion on the page.

## Demo: "Approve this business customer, or refer for review?"
- Round 1 task-centred (tabs, ~20 fields, cue buried on a page of the accounts PDF). Round 2 decision-centred (cue surfaced with source link and a Why). Two matched fictional companies.
- Each round randomly has a red flag or not, so "always refer" doesn't win. Score speed AND accuracy.
- Result card: your times and calls, narration (experts decided from one line in a document, not the fields; insurers, lenders, investors and onboarding teams share the pattern), link to the Insight Analysis App case study, CV.
- All data fictional and labelled. Live visitor averages added after launch (Cloudflare D1).

## Tracking
Free analytics connector (mcp analytics). Events: first-screen exit, first card opened, cue played, demo started/finished, live build click, CV download, call booked. Every shared link carries ?src= (li-profile, li-post-<date>, cv-<company>).

## Launch
www.amiljmalik.com canonical; apex redirects to www. 301s from old Squarespace paths: /launchpad, /summariser, /summariser-1, /analyser, /decision-insights, /experience-futures, /data-driven-design, /things-im-building, /home, /home-1, /launchpad-1. Domain moves Squarespace → Cloudflare Registrar after the site is live.
