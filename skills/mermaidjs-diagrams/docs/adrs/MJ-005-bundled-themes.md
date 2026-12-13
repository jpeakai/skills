---
type: Architecture Decision
schemaVersion: 2
title: osakanights and v2ai ship as bundled themes, reachable by name after every store tier
description: Two bundled themes work with no profile store, and a store profile still wins
tags: [colour]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/mermaidjs-diagrams/scripts/design_profile.ts
  - skills/mermaidjs-diagrams/resources/themes/
  - skills/mermaidjs-diagrams/SKILL.md
  - Makefile
---

# MJ-005: osakanights and v2ai ship as bundled themes, reachable by name after every store tier

## Relates to

- [MJ-004](MJ-004-design-profile-colours.md) (the reader that resolves them).
- Design-profiles DT-019 and DT-021 (osakanights and v2ai render exactly).

## Decision

### The lens

#### Given

Many projects have no design profile, and the skill must still produce on-brand, legible diagrams.
Root `make profile-themes` builds design-profiles' osakanights and v2ai examples with the producer's CLI and copies each `theme.css` into `resources/themes/`.

#### We prefer

`resources/themes/osakanights/theme.css` as the fallback when no profile is named and none is the default.
A named profile resolves through store tiers 1 to 4 first, then `resources/themes/<name>/theme.css`, so `--design-profile v2ai` works with no store.
A store profile of the same name still wins.
`tests/test_design_profile_copies.py` holds both files byte-identical to fresh producer output and the directory to exactly those two names.
Over prose palettes, a hand-maintained fallback, or bundled themes reachable only through a store.

#### Because

The skill works anywhere with no producer at runtime.
A theme the skill ships must be reachable by its name, or shipping it is dead weight.

#### Unless

A project-wide store becomes mandatory; then the bundled copies retire.

## Consequences

### Pros

- A first diagram is on-brand with zero setup.

### Cons

- The lookup order differs from the canonical resolver after its tiers all miss.
- The bundled copies must be rebuilt whenever the producer changes, or the copy test fails.
