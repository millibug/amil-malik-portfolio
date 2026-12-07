---
page: /summariser
title: "Which lines in this report change the decision? Insight Analysis App"
description: "Engineering report review cut from three hours to 15 minutes, with every signal checked and linked to its source."
cueWord: change
evidence: "[Case 01] Insurance underwriting · Shipped · Led a team"
---

# Which lines in this report change the decision?

## In plain English
Insurers pay for long engineering reports about the things they cover. Underwriters rarely had time to read them properly. This service pulls out the signals that matter and shows where each came from.

## Outcome
- Review time fell from 3 hours to 15 minutes per report, measured from system logs
- About 80 hours saved per underwriter per year
- 90% more report insights reviewed
- About 1,000 sessions a month
- Finalist, 2026 National AI Awards

## My part
- **Role:** Design Lead, 2024 to 2026
- **Team:** three, made up of a researcher and a senior and a mid-weight UI/UX designer
- **What I decided:** an expert checks the AI first, and the AI never recommends whether to write a risk

I ran the design thinking workshops, brought in a Cognitive Task Analysis specialist from the University of Bath, and led onboarding design and user testing.

## Screens
1. **The workup.** A summary for each risk area, with the references behind it and what was left out.
   - Alt: Insight Analysis App workup of a submission, with a risk summary and ranked references
2. **Signals with reasons.** Every flagged signal carries its reasoning, from news and filings beyond the submission.
   - Alt: Insight Analysis App alternative views, with sources ranked by relevance
3. **Checked against outside data.** External filings and S&P data are cross-checked against the client's own submission.
   - Alt: Insight Analysis App S&P metrics chart beside the source document

## The expert cue
A signal is only useful if you can open the passage behind it. Underwriters would not act on what they could not check.

## Options
| Chose | Dropped | Why |
| --- | --- | --- |
| A named expert reviews each summary | Underwriters checking their own | Self-checking ate much of the time saved. |
| Grouped signals | A single traffic-light rating | People checked less when the answer looked simple. |
| A service in Launchpad and Slack | A separate place to visit | API calls rose as visits to the interface fell. Heavy users told us they trusted the summaries in Slack. |

## What didn't work
The single expert became a bottleneck, and review added a day. Scaling it needed buy-in from each line of business.

## Who did what
AI read and flagged. A subject expert checked. The underwriter decided.
