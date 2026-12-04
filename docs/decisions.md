# Agreed decisions (3 Dec 2026)

Read before building. Change only when Amil agrees.

## Positioning
- One identity: Lead Product Designer. Line: "I design for the decision, not the screen." Under it: "AI decision tools for regulated finance."
- Readers: recruiter (60–90s, first screen), Head of Design (craft, ownership), founder (live builds, often on phone), panel engineer/PM (trade-offs, handoff).
- No role switcher on the home page. Tailoring happens only on /for/<company> briefs (noindex).

## Home page
1. Fit strip above the fold: name, title (same as CV), sector, London, available now, Download CV. No booking link: people email or call.
2. Hero headline with the animated Cue (below).
3. Demo invite, skippable.
4. Decision cards, in order: Kernel duplicate-merge build (built myself, live, 3 hrs), Smartbricks/Kestrel build (built myself, design system, 3.5 hrs), underwriting workbench / Launchpad (shipped, led a team). Tags describe evidence: Built myself, Shipped, Led a team. Card cue words are italic only; the one highlight on home is in the headline.
5. More work row: Insight Analysis App, Wordings Analysis Tool. Things I'm building: Ready in 3, design harness, later-life admin.
6. How I built this: reader personas, synthetic CTA findings labelled untested, three directions dropped and why, funnel results after launch.

## Case study frame
Decision and stakes, then outcome up top. "My part" box (role, team, what I decided). Real screens full width with detail notes. Expert cue. Options chosen and dropped. What didn't work. What I'd ask you. Human vs AI split stated.

## Animated Cue (hero)
- Desktop only (768px and up, with a mouse or trackpad). Phones and tablets get the static headline, no animation.
- Trigger: hover or keyboard focus.
- Sequence (~2s total): flood of grey mono decision fragments (generic FS questions, e.g. "Approve or refer?", "Which account is the real one?", "Is this report current?", "14 tabs open", "22 fields to check", "Unread: 40-page PDF") → clarity frame (highlight on "doubts" only): "[ ONE DECISION ] Approve or refer?" with the cue "The auditor doubts it can keep trading" highlighted, line "Everything else falls away. That's the job." and link "Try it yourself (40 secs)" and holds until the pointer or focus leaves, or Esc. Flood lasts about 1.2s.
- Fit strip stays visible throughout. prefers-reduced-motion: simple fade, no flood. Only motion on the page.

## Demo: "Approve this business customer, or refer for review?"
- Round 1 task-centred (tabs, ~20 fields, cue buried on a page of the accounts PDF). Round 2 decision-centred (cue surfaced with source link and a Why). Two matched fictional companies.
- Each round randomly has a red flag or not, so "always refer" doesn't win. Score speed AND accuracy.
- Result card: your times and calls, narration (experts decided from one line in a document, not the fields; insurers, lenders, investors and onboarding teams share the pattern), link to the Insight Analysis App case study, CV.
- All data fictional and labelled. Live visitor averages added after launch (Cloudflare D1).

## Tracking
Free analytics connector (mcp analytics). Events: first-screen exit, first card opened, cue played, demo started/finished, live build click, CV download. Every shared link carries ?src= (li-profile, li-post-<date>, cv-<company>).

## Design system
Storybook is built into the site at /design-system, noindex.

## Launch
www.amiljmalik.com canonical; apex redirects to www. 301s from old Squarespace paths: /launchpad, /summariser, /summariser-1, /analyser, /decision-insights, /experience-futures, /data-driven-design, /things-im-building, /home, /home-1, /launchpad-1. Domain moves Squarespace → Cloudflare Registrar after the site is live.

## Milestone 3: pages (prototype signed off 3 Dec 2026)
- Flow for every milestone: prototype, Amil signs off, then build.
- Demo invite and the Cue's "Try it yourself" link stay hidden until milestone 4 (`demoLive` in `content/site.json`).
- Card title opens the case study. Cases 01 and 02 also get a "Live build" link.
- Phones show a cropped detail of each screen; tap for the full screen.
- Company brief: My read, Closest work, Three questions I'd ask, Where I'd start. Hidden from search; anyone with the link can open it. "Example Co" is fictional.
- No menu. Case pages have "All work" and CV at the top, "Next case" and contact at the bottom.
- Dark (Ink) theme throughout, no toggle.
- CV and email links appear only once the web CV (`public/amil-malik-cv.pdf`) and a contact address are added.

## Hero animation (agreed 3 Dec 2026, prototype awaiting sign-off)
- Replaces the earlier flood-then-clarity Cue. Hover "decision" for a moment: about 4s of noise across the whole page, a pause on "More data. More insight. No more clarity.", then five steps: Decision, Cues, Structure, Agents, Disclosure.
- The Agents step splits the work: agents prepare (reduce the search, surface the cue), a person decides. The final screen leaves Approve and Refer unselected.
- Laptop and desktop only. Phones keep the still headline.
- Pause, step index, Close and Esc throughout. Reduced motion gets still frames.
- Goes live together with the milestone 3 pages.
- Prototype: https://claude.ai/artifact/LmUjzbH1zfA6XjuHbFYBWp
- Example decision (3 Dec 2026): "Go ahead with this company, or look closer?" so it covers lending, insurance, investment, wealth and funds, not only underwriting. Step 1 adds "Lenders, insurers, investors and wealth managers all make this call." All five steps stay (about 40s, stated up front). The milestone 4 demo should use the same example.

## Hero animation, final story (signed off 4 Dec 2026)
Replaces the five-step version above. Reader-paced, five screens, built for readability and accessibility:
1. "You added AI. Your users got more to read." The page goes black, noise fades in.
2. "Only 3 of 17 steps need judgement." Noise settles into a service map with a key: routine step, needs judgement, done by AI.
3. "I design around those 3 decisions." Zoom 2.5x into one decision; 40 pages to one cue. Real result: 3 hours to 15 minutes (Insight Analysis App, Convex).
4. "I organise the team around them too." Dots regroup into one team per decision; people in the loop; overrides feed back.
5. "Where I add value": find the steps that need judgement; design the service around them; organise people and AI so it keeps learning. Button to the Insight Analysis case.
- Pace: 375 ms a word (BBC subtitle guidance, 160 wpm) plus 1.5 s, from when the words are on screen. About 50 s untouched.
- Controls: Back, Pause, Next/Replay (44 px), arrows, Space, Esc. Focus trapped while open, returned on close. Words announced per screen; noise and drawings hidden from screen readers.
- Start: visible "See where I add value · 45 sec" link under the headline, plus hover on "decision". Desktop only. Reduced motion: no zoom, words still get full reading time.
