---
type: Architecture Decision
schemaVersion: 2
title: "Gravitas adjectives are slop; state the consequence instead"
description: "State the consequence instead of claiming importance"
tags: [gooddocs]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/gooddocs/resources/slop_smells.md
---

# GDADR-014: Gravitas adjectives are slop; state the consequence instead

## Decision

### The lens

#### Given

The maintainer flagged phrases like "load-bearing idea" and "hard-fought idea" as AI slop.
They are the lexical cousin of the em-dash (GDADR-013).

#### We prefer

Stating the named consequence, over a gravitas adjective.
Slop smell S5 (borrowed-gravitas phrases) carries a greppable, growable phrase family.
Audit prunes the phrase, then asks whether it was masking a `why-gap`.
If the importance was real, it is replaced with the named consequence or an ADR pointer.
If not, the sentence goes.

#### Because

A model reaches for these phrases because they *sound* like an author who earned the scar.
They assert importance without evidence a reader can check.
Worse than filler, they stand in for the WHY, so the author is excused from writing the consequence that would have proved the claim.
If the doc cannot name what breaks when the thing moves, the adjective was decoration, and decoration fails the S2 delete test.
Importance is shown, not asserted.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Write, restructure, and voice passes all strip these phrases.
- S5 hands off to the why-gap category rather than deleting a real rationale, keeping GDADR-012 intact (autofix never invents a WHY).

### Cons

- Each match needs a judgement about whether it hid a real reason.
