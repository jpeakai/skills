---
type: Architecture Decision
schemaVersion: 2
title: the showcase builds each brand's theme construction from its seed.css with the installed design-profiles skill
description: The construction diagram is rebuilt from the seed and must match the theme
tags: [showcase]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/showcase.py
  - skills/richdocs/resources/themes/<name>/seed.css
---

# RD-024: the showcase builds each brand's theme construction from its seed.css with the installed design-profiles skill

## Relates to

- Supersedes in part [RD-003](RD-003-self-contained-vendoring.md) (richdocs calls one sibling skill, design-profiles, for the theme construction).
- [RD-023](RD-023-showcase-visual-test-bench.md) (the Sankey every brand shows).
- Replaces the generated construction file [RD-010](RD-010-one-theme-css-per-page.md) and [RD-016](RD-016-built-in-brands.md) name.
- Applies design-profiles DT-001 and DT-002.

## Decision

### The lens

#### Given

Every brand the showcase shows is a theme.css built by design-profiles from a seed.css: built-in themes, store profiles and ad-hoc builds alike.
The Theme Construction Sankey needs the producer's lineage, which theme.css does not carry.
A construction precomputed at UI Build time covers only the brands known then, so any other brand loses the section.
design-profiles is the only producer (DT-001) and ships beside richdocs in the same plugin.

#### We prefer

The showcase finds each brand's seed.css beside its theme.css and runs the design-profiles skill installed beside richdocs (`bun {SKILLS_ROOT}/design-profiles/scripts/profiles.ts construction SEED.css`) at generation time.
The rebuilt colours must equal the brand's theme.css in both modes.
A missing design-profiles skill, a missing seed.css or a mismatch stops the showcase with the path and the cause.
Built-in themes ship their seed.css beside theme.css so they take the same path.
Over any of these:

- vendoring a copy of the producer
- a generated construction file
- a section that disappears for unknown brands
- a construction shown beside a theme.css it no longer describes

#### Because

A seed.css and its theme.css are all the construction needs, so the showcase can always draw it.
Delegating to the producer itself keeps one copy of the colour maths, so the Sankey cannot drift from what design-profiles builds.
A silent gap or a stale theme would make the visual test bench approve something it never checked.

#### Unless

richdocs is installed without design-profiles beside it.
Then the showcase cannot build a construction, and the fix is to install the producer, not to vendor it.

## Consequences

### Pros

- Every brand kind shows its construction, and a stale theme.css is caught when the showcase runs.
- No Generated File and no vendored copy to keep fresh.

### Cons

- The showcase needs Bun and the design-profiles skill at generation time, and spends one producer build per brand.
- A theme.css shipped without its seed.css can no longer be shown.
