---
type: Architecture Decision
schemaVersion: 2
title: a shadcn/ui preset string is the other seed form
description: A preset resolves once into a seed.css, so later builds are offline
tags: [format]
status: accepted, superseded in part by DT-027
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/shadcn.ts
  - skills/design-profiles/scripts/shadcn_profile.ts
---

# DT-006: a shadcn/ui preset string is the other seed form

## Relates to

- [DT-002](DT-002-seed-css-to-theme-css.md) (seed in, theme out).
- [DT-014](DT-014-golden-walk-derivation.md) (the walk).
- Superseded in part by [DT-027](DT-027-stated-chart-ramp-stays-in-shadcn.md) (the chart ramp no longer seeds the walk).

## Decision

### The lens

#### Given

A shadcn/ui preset string encodes a complete design.
The public `shadcn/preset` decoder selects its options and `shadcn/registry` supplies the actual CSS values and font metadata.

#### We prefer

`init --preset CODE` resolves the preset once, through an optional network adapter, and writes the resolved values as a seed.css, so every later build is offline.
The preset's colours, alpha, fonts and radius are stated values.
Its chart ramp seeds the walk: ten roots at golden-angle steps from each mode's own `chart-1`.

The preset's five-shade lightness, chroma and hue offsets transfer to every root, reducing only chroma to fit sRGB.
The preset's own `chart-1` to `chart-5` stay as stated.
Over re-entering a preset's design by hand.

#### Because

An existing shadcn/ui design becomes a brand profile in one step, and a resolved seed rebuilds without the network.

#### Unless

The shadcn preset or registry APIs stop being public.

## Consequences

### Pros

- Any shadcn/ui design is a profile in one command.

### Cons

- Only `init --preset` needs the network and the shadcn packages.
