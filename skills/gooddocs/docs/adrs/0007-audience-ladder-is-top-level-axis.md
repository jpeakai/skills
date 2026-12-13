---
type: Architecture Decision
title: "The audience ladder is the top-level axis; Diátaxis is within-rung; purity softened"
description: "Classify by reader rung first, then by Diátaxis lens"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/lenses.md
---

# ADR-7: The audience ladder is the top-level axis; Diátaxis is within-rung; purity softened

## Relates to

- Amends [ADR-4](0004-survey-principles-in-one-resource.md)'s content and the original "non-negotiable" purity stance.

## Context

The maintainer clarified that "lenses" meant the three-stage learning ladder (Quickstart → User Guides → API Reference = Beginner → Intermediate → Expert).
Red-team research confirmed:

- major docs sites put the ladder at top-level nav with Diátaxis types inside rungs
- Diátaxis's own author disclaims per-page purity
- whole genres don't fit the four types
- scannability evidence is about lookup tasks, not learning

## Decision

Two-axis classification (rung × lens).
Scannability/summary-first at full force on lookup rungs, relaxed on learning rungs.
Purity is a default with sanctioned escapes (deliberate fusion, small-project single README, overview/FAQ/gallery categories).

## Consequences

Audit severity became claim-type × rung-traffic; write mode picks rung before lens.

## Lens

When classifying a doc, ask "who is the reader and how much do they already know" (rung) before "what are they trying to do" (lens).
Never enforce a framework harder than its own author does.
