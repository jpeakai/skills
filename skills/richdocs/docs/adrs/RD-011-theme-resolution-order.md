---
type: Architecture Decision
schemaVersion: 2
title: a design profile is looked up first; a project override dir and the osakanights default back it
description: An explicit choice wins, then the project default, then the default brand
tags: [theming]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/scripts/showcase.py
  - skills/richdocs/scripts/profile_resolver.py
  - skills/richdocs/SKILL.md
---

# RD-011: a design profile is looked up first; a project override dir and the osakanights default back it

## Relates to

- [RD-010](RD-010-one-theme-css-per-page.md) (what a theme is).
- [RD-012](RD-012-reader-port-held-by-behaviour.md) (the Python reader).
- Applies design-profiles DT-001.

## Decision

### The lens

#### Given

A brand used to be hand-authored once per skill.
design-profiles is now the only producer, writing one shared store, looked up in five tiers, that every consumer reads (DT-001).
An unbranded default output is a decision made by omission.
A project needs to override or add themes without editing the skill's own `resources/themes/`.

#### We prefer

`md2html.py` resolves exactly one theme.css: `--theme-css PATH` wins, then an explicit `--profile`, then an explicit `--theme`.
With none, `.design-profiles/.default-profile` applies; with no profile, the default brand `osakanights`, whose built-in theme.css is also the compiled profile fallback (tier 5).
A profile or theme that was asked for and cannot be found fails loudly.

Named themes resolve from two roots in precedence order: the cwd-relative `tmp/richdocs/theme/<name>/` (only when it exists), then the built-in `resources/themes/`.
`showcase.py` uses the same lookups.
Over a brand authored separately in each skill, an unbranded default, or editing the skill's own themes per project.

#### Because

Consume compiled profile values rather than maintaining a second palette authority.
A default is a decision, not a neutral: pick the branded one.
A project customisation point in a self-contained skill is an optional, additive override dir resolved by precedence.
Present, it adds; absent, the skill is exactly its built-in set.

#### Unless

A project needs overrides committed with the skill rather than kept project-local, or a surface needs a value that only the consumer can compute.

## Consequences

### Pros

- One curated brand paints every richdocs surface, and the default and the producer's output cannot drift.
- With no override dir the search collapses to exactly the built-in themes.

### Cons

- The prebuilt fallback must be rebuilt when curation changes.
- The symlink invariant guards the built-in themes only; the project dir sits outside the skill's portability contract.
