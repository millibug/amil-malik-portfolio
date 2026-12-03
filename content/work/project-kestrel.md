---
page: /case/project-kestrel
prototype: "TBC in milestone 3: confirm the live Kestrel address"
title: "Is this investment judgement sound? Project Kestrel case study"
description: "A property underwriting workbench that asks the analyst for five judgements and keeps the rest one click away."
cueWord: sound
evidence: "[Case 02] Commercial property · Built myself · 3.5 hrs"
---

# Is this investment judgement sound?

## In plain English
Before a firm buys a warehouse estate, an analyst has to check the case for it. AI can do much of the reading. I designed and built a workbench that shows the analyst the few calls that still need them.

## The decision and the stakes
An analyst is underwriting an £80m UK logistics deal. Agents can produce plenty of analysis. The hard part is knowing what to trust, because checking every output can take longer than doing the work by hand.

## Outcome
A working concept with its own design system, researched and built in about 3.5 hours. It was a take-home design brief and has not shipped. I fixed the problems found in a structured expert walkthrough. I have not yet tested it with analysts. All data is fictional.

[Open the live build]

## My part
- **Role:** sole designer
- **Team:** me, using my design thinking harness and Claude Code [CONFIRM 2]
- **What I decided:** what the analyst must judge, how evidence appears, and what the AI may change

## Screens
1. **The verdict.** Reasons first, then five judgements. 36 other assumptions are accepted and 9 inconsistencies resolved.
   - Alt: Project Kestrel overview with a verdict and five open judgements
2. **One judgement.** Three positions, the evidence, the firm's past decisions and the strongest case against.
   - Alt: A judgement screen comparing three positions with evidence
3. **Source on the number.** Every figure opens at the exact passage it came from.
   - Alt: A rent figure opened to the source passage in a lease memo
4. **Design system.** Patterns for deciding a judgement and resolving a conflict, plus states for stale and unverified information.
   - Alt: Design system page showing decision patterns and uncertainty states

## The expert cue
The rent roll says £8.10 per sq ft for Unit C. A rent review memo says it fell to £7.60, and neither the roll nor the sales document was updated.

## Options
| Chose | Dropped | Why |
| --- | --- | --- |
| Ask for decisions | A review list | A list asks the analyst to check everything. |
| Source beside each figure | A separate audit page | Analysts check numbers where they read them. |
| Pre-select the AI's proposal, with "give my view first" one click away | Asking for the analyst's number first | Faster on routine items. It risks anchoring. |
| Confidence in words, with a reason | Percentage scores | A percentage looks more precise than the evidence allows. |

## Why note
A rumour can prompt a question. It cannot move a number.

## What didn't work
I don't yet know whether pre-selecting the proposal anchors analysts. That is the first thing I would test.

## What I'd ask you
- Where would a pre-selected answer be dangerous for your analysts?
- How much friction should a material decision carry?
- When your documents disagree, which one wins today?

## Who did what
I framed the research and made the design calls. Claude Code wrote the code.
