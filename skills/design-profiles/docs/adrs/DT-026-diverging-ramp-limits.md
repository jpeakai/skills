---
type: Architecture Decision
schemaVersion: 2
title: diverging ramps span fixed lightness limits per mode
description: Fixed lightness ends keep diverging steps readable in each mode
tags: [colour]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-026: diverging ramps span fixed lightness limits per mode

## Relates to

- Extends [DT-017](DT-017-every-surface-painted.md) (every surface painted).
- Extends [DT-013](DT-013-status-colours-derivation.md) (status hue and chroma for the negative and alternative ramps).

## Decision

### The lens

#### Given

Plotly's diverging scales need three steps on each side of a neutral zero (`--plotly-diverging-zero`, the `muted` surface).
shadcn/ui has no diverging ramp, so no shadcn default applies.

#### We prefer

| Mode | Step nearest zero | Step farthest from zero |
|---|---|---|
| light | lightness 0.88 | lightness 0.42 |
| dark | lightness 0.30 | lightness 0.82 |

The middle step sits halfway.
Chroma is capped by the gamut and by the ramp's own limit.
The positive ramp takes the brand fill's chroma; the negative and alternative ramps take `chroma.status` (0.18).
The four limits live in `DEFAULTS` under the `diverging.` prefix.
Over solving each step to a contrast target.

#### Because

Values near zero should sit close to the page and values far from it should stand out.
On every shipped brand, no step vanishes into its page and no two steps match.

#### Unless

A step fails to separate from its page or from its neighbour on some brand; then solve the steps to a separation target instead.

## Consequences

### Pros

- Diverging charts read the same way on every brand.

### Cons

- The limits are fixed per mode and do not follow a stated page lightness.
