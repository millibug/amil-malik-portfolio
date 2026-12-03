---
page: /case/duplicate-merges
prototype: /work/duplicate-resolution/
title: "Which merges are safe to bulk-approve? Case study"
description: "A duplicate account queue that only allows bulk approval when the evidence is strong enough."
cueWord: safe
evidence: "[Case 01] RevOps data · Built myself · 3 hrs"
---

# Which merges are safe to bulk-approve?

## In plain English
Sales systems collect duplicate accounts. Someone has to decide which pairs to merge. I designed and built a queue that shows which ones can be approved together and which need a proper look.

## The decision and the stakes
A RevOps analyst reviews pairs of CRM accounts. A wrong merge costs more than a right one saves. It can orphan an open deal, and one bad merge can end trust in every suggestion.

## Outcome
A working build, from brief to deployed in about 3 hours. It was a take-home design brief, so it has not shipped and has not been tested with users. All data is fictional.

[Open the live build]

## My part
- **Role:** sole designer
- **Team:** me, with Claude Code writing the code
- **What I decided:** the confidence floor, the safeguard rules, and which differences between records matter

## Screens
1. **The queue.** 137 pairs need a decision, worth $15.9M in open pipeline. Lanes are ordered by risk.
   - Alt: Duplicate resolution queue with high, medium and low risk lanes
2. **Bulk approval.** In the low risk lane, 45 of 198 pairs sit below 70% confidence and are left out. You can still see them.
   - Alt: Low risk lane showing pairs excluded from bulk approval
3. **Safeguarded accounts.** Seven pairs are locked out of bulk actions.
   - Alt: Safeguarded pair marked as excluded from merge, delete and bulk actions

## The expert cue
One record carries live pipeline and the other doesn't. Merge them the wrong way round and an open deal loses the record it was tracked against.

## Options
| Chose | Dropped | Why |
| --- | --- | --- |
| Gate bulk approval on confidence as well as risk | Risk tier alone | Risk says how bad a mistake would be. Confidence says how likely it is. |
| Three risk lanes | A fourth "very low" lane | It never behaved differently from "low". |
| Say rollback is best-effort | A true undo | The design should not promise what the system can't do. |
| "Not a duplicate" as its own action | Treating it as a skip | Correcting the system should be as easy as agreeing with it. |

## Why note
A wrong merge can move someone's pipeline to the wrong owner.

## What didn't work
The feedback on my first version was that it needed more finish in the visual and interaction detail. [CONFIRM 1]

## What I'd ask you
- How often does a pair need the account owner's own knowledge? Is any of it already on record?
- Should this question go to the owner where they already work, such as Slack?
- Is your team content that a merge can't be fully undone?

## Who did what
I wrote the spec and made the design calls. Claude Code wrote the code.
