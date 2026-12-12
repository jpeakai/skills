---
type: Architecture Decision
schemaVersion: 2
title: theme.css paints every rendering surface, setting each library's colours explicitly
description: Each library's colours are custom properties that a consumer reads and passes on
tags: [surfaces]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
  - skills/design-profiles/scripts/seed_css.ts
---

# DT-017: theme.css paints every rendering surface, setting each library's colours explicitly

## Relates to

- [DT-002](DT-002-seed-css-to-theme-css.md) (theme.css is the output).
- [DT-016](DT-016-categorical-colour-general.md) (categorical colour).
- [DT-018](DT-018-mermaid-v12-minimum.md) (Mermaid).

## Decision

### The lens

#### Given

Canvas libraries (Plotly, Cytoscape, deck.gl, Mermaid, draw.io) draw outside the CSS cascade and fill any colour left unset with their own derivation.
Mermaid, for example, rotates hue from `primaryColor`.

#### We prefer

theme.css carries, per mode, a custom property for every colour each surface needs.
Each is named `--<surface>-<key>` (for example `--plotly-colorway-03`, `--mermaid-primaryColor`), with alpha flattened wherever the library cannot composite it.
Every key a library would otherwise derive is set explicitly, from the profile's roles and categorical palette.

A consumer reads these variables and passes them to the library; it never computes a colour.
Adding a surface is a new block of variables in curation, never logic in a consumer.
Over leaving keys for a library to derive, or design logic in consumers.

#### Because

An unset key is an off-brand colour the library chose; setting every key keeps every surface on-brand and contrast-checked.

#### Unless

A library gains a way to read CSS variables directly; then its block can shrink to what it reads.

## Consequences

### Pros

- Every surface is on-brand in both modes, from one file.

### Cons

- theme.css grows with each surface's key set.
