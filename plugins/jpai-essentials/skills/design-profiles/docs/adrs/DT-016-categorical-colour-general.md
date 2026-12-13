---
type: Architecture Decision
schemaVersion: 2
title: "categorical colour is general: any set of categories takes the palette in order, on every surface"
description: Categories take palette slots in order, with no palette per element type or library
tags: [colour, categorical]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
  - skills/design-profiles/SKILL.md
---

# DT-016: categorical colour is general: any set of categories takes the palette in order, on every surface

## Relates to

- [DT-014](DT-014-golden-walk-derivation.md) (the palette).
- [DT-017](DT-017-every-surface-painted.md) (every surface).

## Decision

### The lens

#### Given

Colour is a channel for encoding categories wherever information is drawn: chart series, graph and diagram node classes, compound groups, lanes, map layers, legends.

#### We prefer

Any set of categories, on any surface, takes `--categorical-01`, `-02` and onward in order.
A root's shades serve members, tones or bands within a category.
No per-meaning hues and no analysis of what a category means; status is a separate channel (DT-013).
Over palettes per element type or per library.

#### Because

One ordered palette makes the same category the same colour across every chart, graph and diagram in a document.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Categories read consistently across every surface.

### Cons

- Order carries no meaning, so authors assign categories to slots deliberately.
