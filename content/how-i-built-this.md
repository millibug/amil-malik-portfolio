---
page: /how-i-built-this
title: "How do you design a portfolio around a hiring decision?"
description: "The readers I designed this site for, what I dropped, what AI did and how I'll measure it."
cueWord: hiring
---

# How I built this

## The decision I designed for
Yours: should I shortlist Amil?

## Who I designed for
| Reader | Their question |
| --- | --- |
| Recruiter, 60 to 90 seconds | Do I pass this to the hiring manager? |
| Head of Design | Can this person lead and still make? |
| Founder, often on a phone | Would I trust them to own design alone? |
| Engineer or PM on the panel | What should I ask, and will they slow us down? |

## What I tested, and what I didn't
I ran synthetic Cognitive Task Analysis interviews, with Claude playing each reader. No real readers took part. Treat these as hunches:

- The first screen and the case study titles decide most visits
- Craft is judged from screens more than words
- If everything says "we", readers assume I didn't do it
- A process that looks too tidy invites suspicion

## What I dropped
| Dropped | Why |
| --- | --- |
| Three first directions, none used whole: a decision log, a "make the call" game and a brief for each company | I kept the log as the base and the briefs for applications. The game became a short demo you can skip. |
| A switch for Lead, Founding or Strategy | Claude suggested it. I asked whether it made me look unsure of what I want to be. It did. |
| A booking link | People email or call. |
| The headline animation on phones | Phones don't need it. |

## What AI did
I set the direction, made the calls and signed off each step. Claude researched, sketched, drafted this copy from my notes and wrote the code. [CONFIRM 4]

## How it's made
A static site built with Astro and hosted on Cloudflare. Design tokens and components live in a Storybook [design system]. Changes go to a preview first, and nothing goes live until I say "publish".

## How I'll know if it works
I'll track whether readers get past the first screen, open a case, try the demo, open a live build and download my CV. Results will go here after launch, including the ones that prove me wrong.
