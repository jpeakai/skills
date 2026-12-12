---
type: Architecture Decision
schemaVersion: 2
title: status colours use conventional hues, solved to AA text contrast
description: Danger, warning and the other status roles keep hues readers already know
tags: [colour, defaults]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-013: status colours use conventional hues, solved to AA text contrast

## Relates to

- [DT-008](DT-008-defaults-maximise-contrast.md) (maximise contrast).
- [DT-009](DT-009-oklch-full-precision.md) (OKLCH).

## Decision

### The lens

#### Given

Danger, warning and success carry meaning by convention, independent of the brand, and are read as text.

#### We prefer

| Role | OKLCH hue | Precedent |
|---|---|---|
| `destructive` (danger) | 25 | Primer danger 24.6, Tailwind red-600 27.3, Material 3 error 28.7 |
| `status-warning` | 75 | Primer attention 75.0 |
| `status-good` (success) | 148 | Primer success 148.0, Tailwind green-600 149.2 |

Chroma is capped at 0.18 (Material 3 error is 0.178); lightness is solved to 4.5:1 on every ground.

The search starts at lightness 0.6 (`start.status`) and takes the nearest lightness that passes.
0.6 fails in both modes on every shipped brand.
Each colour therefore lands at the weakest contrast that passes AA, 4.5 to 4.6:1.
Any start between the light result (about 0.55) and the dark result (about 0.61) gives the same colours.
0.6 also sits between Tailwind red-600 (0.577) and green-600 (0.627).

Status colours are never categorical slots, and colour never carries a status alone: a label goes with it.
Over status hues taken from the brand walk.

#### Because

Conventional hues are read correctly without a legend, and AA keeps them legible as text.

#### Unless

A brand states its own status colours (DT-005).

## Consequences

### Pros

- Status reads the same across every brand.

### Cons

- A status hue can sit close to a brand or categorical hue.
