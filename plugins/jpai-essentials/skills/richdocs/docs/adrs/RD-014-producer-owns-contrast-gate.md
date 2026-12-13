---
type: Architecture Decision
schemaVersion: 2
title: design-profiles is the only contrast gate; richdocs runs none of its own
description: The profile producer checks colour pairings and richdocs trusts its build
tags: [theming, contrast]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/SKILL.md
  - skills/richdocs/resources/rich-blocks.md
  - skills/richdocs/scripts/Makefile
---

# RD-014: design-profiles is the only contrast gate; richdocs runs none of its own

## Relates to

- [RD-010](RD-010-one-theme-css-per-page.md) (every theme is the producer's build).
- [RD-013](RD-013-shadcn-roles-brand-colour-three-jobs.md) (the roles the page pairs).
- Applies design-profiles DT-001 and DT-008.

## Decision

### The lens

#### Given

Every theme richdocs renders is a theme.css built by design-profiles (RD-010).
The build already scores every text pairing the page renders, in both modes:

- body and muted text and links on the page, card and muted grounds
- text on the primary fill
- status text
- graph node labels (`foreground` on `primary-subtle`)

Only the producer knows which values the seed stated, so only it can tell a defect in the defaults from a brand's choice (DT-008).
richdocs once ran its own gate, `themecheck.py`, which could not make that distinction and failed both alike.

#### We prefer

design-profiles as the single contrast gate: `build` fails a defect in the defaults, reports a stated choice as information, and `status` lists every verdict.
richdocs reads theme.css and checks no colour pairing; a theme that reads badly is fixed in its seed.css and rebuilt.
Over a second gate in richdocs that re-scores the producer's output without knowing what was chosen.

#### Because

A gate belongs with the one component that knows intent; a second gate either duplicates the first or contradicts it.

#### Unless

richdocs renders a pairing the producer does not score; then that pairing is added to the producer's checks, not to a richdocs gate.

## Consequences

### Pros

- One verdict per pairing, and a brand's stated choice is never failed downstream.
- richdocs' CI no longer depends on contrast arithmetic it does not own.

### Cons

- A new richdocs surface that pairs two roles in a new way is unchecked until design-profiles adds the pair.
