---
type: Architecture Decision
schemaVersion: 2
title: a seed may state any final value; defaults never override taste
description: A stated value is kept verbatim and later values derive from it
tags: [defaults]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/seed_css.ts
  - skills/design-profiles/scripts/profiles.ts
---

# DT-005: a seed may state any final value; defaults never override taste

## Relates to

- [DT-004](DT-004-one-colour-complete-seed.md) (defaults).
- [DT-008](DT-008-defaults-maximise-contrast.md) (a stated deviation is a choice).

## Decision

### The lens

#### Given

Real brands have hand-picked values no rule reproduces: neutrals, link colours, chart series, diagram colours.

#### We prefer

Any variable theme.css writes may be stated in seed.css under the same name, in `:root` or `.dark`.
A stated value is kept verbatim, and every value derived after it derives from it.
A stated value is never pushed to meet a contrast target, and never fails a build (DT-008).
Over a fixed list of statable roles.

#### Because

Reasonable defaults exist to fill gaps, never to override taste.
Stating by the output's own name makes the seed a subset of the theme, with no second vocabulary.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Any brand can be matched exactly from its seed alone.

### Cons

- A stated value can miss a contrast target; it is reported, not corrected.
