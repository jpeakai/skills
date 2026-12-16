---
type: Architecture Decision
schemaVersion: 2
title: "The audience ladder is the top-level axis; Diátaxis is within-rung; purity softened"
description: "Classify by reader rung first, then by Diátaxis lens"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/lenses.md
---

# GDADR-007: The audience ladder is the top-level axis; Diátaxis is within-rung; purity softened

## Relates to

- Amends [GDADR-004](GDADR-004-survey-principles-in-one-resource.md)'s content and the original "non-negotiable" purity stance.

## Decision

### The lens

#### Given

The maintainer clarified that "lenses" meant the three-stage learning ladder (Quickstart → User Guides → API Reference = Beginner → Intermediate → Expert).
Red-team research confirmed:

- major docs sites put the ladder at top-level nav with Diátaxis types inside rungs
- Diátaxis's own author disclaims per-page purity
- whole genres don't fit the four types
- scannability evidence is about lookup tasks, not learning

#### We prefer

Two-axis classification (rung × lens), over Diátaxis purity as a non-negotiable rule.
Scannability and summary-first apply at full force on lookup rungs, and are relaxed on learning rungs.

#### Because

When classifying a doc, "who is the reader and how much do they already know" (rung) comes before "what are they trying to do" (lens).
Never enforce a framework harder than its own author does.

#### Unless

A sanctioned escape from purity applies: deliberate fusion, a small-project single README, or an overview, FAQ or gallery category.

## Consequences

### Pros

- Audit severity is claim-type × rung-traffic.

### Cons

- Write mode has to pick a rung before a lens.
