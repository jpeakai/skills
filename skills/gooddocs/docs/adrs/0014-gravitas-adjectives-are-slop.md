---
type: Architecture Decision
title: "Gravitas adjectives are slop; state the consequence instead"
description: "State the consequence instead of claiming importance"
tags: [gooddocs]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/gooddocs/resources/slop_smells.md
---

# ADR-14: Gravitas adjectives are slop; state the consequence instead

## Context

The maintainer flagged phrases like "load-bearing idea" and "hard-fought idea" as AI slop.
They are the lexical cousin of the em-dash (ADR-13).
A model reaches for them because they *sound* like an author who earned the scar, but they assert importance without evidence a reader can check.
Worse than filler, they stand in for the WHY, so the author is excused from writing the consequence that would have proved the claim.

## Decision

Add slop smell S5 (borrowed-gravitas phrases) with a greppable, growable phrase family.
Audit prunes the phrase, then asks whether it was masking a `why-gap`.
If the importance was real, it is replaced with the named consequence or an ADR pointer.
If not, the sentence goes.

## Consequences

Write, restructure, and voice passes all strip these phrases.
S5 explicitly hands off to the why-gap category rather than deleting a real rationale, keeping ADR-12 intact (autofix never invents a WHY).

## Lens

When prose *claims* something matters, demand the consequence.
If the doc cannot name what breaks when the thing moves, the adjective was decoration, and decoration fails the S2 delete test.
Importance is shown, not asserted.
