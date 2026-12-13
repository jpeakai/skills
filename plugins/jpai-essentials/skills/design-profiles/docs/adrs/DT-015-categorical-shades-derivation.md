---
type: Architecture Decision
schemaVersion: 2
title: each categorical root has five shades, from one reference ramp's ratios
description: Reference ratios turn each categorical root into five shades
tags: [colour, categorical]
status: proposed
accepted_on:
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-015: each categorical root has five shades, from one reference ramp's ratios

## Relates to

- [DT-006](DT-006-preset-string-seed.md) (a preset brings its own ramp).
- [DT-009](DT-009-oklch-full-precision.md) (OKLCH).
- [DT-014](DT-014-golden-walk-derivation.md) (the roots).
- [DT-016](DT-016-categorical-colour-general.md) (categorical colour is general).
- [DT-027](DT-027-stated-chart-ramp-stays-in-shadcn.md) (a stated chart ramp stays in shadcn's variables).

## Decision

### The lens

#### Given

A category often needs related tones: a group and its members, a series and its confidence band, a compound node and its children.
The reference ramp is that preset's `chart-1` to `chart-5`, which are Tailwind v4's teal 300, 500, 600, 700 and 800:

| Shade | Reference (L, C, h) | Lightness ratio | Chroma ratio | Hue offset |
|---|---|---|---|---|
| 1 | 0.855, 0.138, 181.071 | 1 | 1 | 0° |
| 2 | 0.704, 0.140, 182.503 | 0.704 / 0.855 = 0.823 | 0.140 / 0.138 = 1.014 | +1.432° |
| 3 | 0.600, 0.118, 184.704 | 0.600 / 0.855 = 0.702 | 0.118 / 0.138 = 0.855 | +3.633° |
| 4 | 0.511, 0.096, 186.391 | 0.511 / 0.855 = 0.598 | 0.096 / 0.138 = 0.696 | +5.320° |
| 5 | 0.437, 0.078, 188.216 | 0.437 / 0.855 = 0.511 | 0.078 / 0.138 = 0.565 | +7.145° |

#### We prefer

For every root `(L, C, h)` in each mode, shade `j` is `(L × Lratioⱼ, C × Cratioⱼ, h + offsetⱼ)`, then fitted to sRGB by reducing chroma only (DT-009).
Shades are `--palette-NN-1` to `--palette-NN-5`; shade 1 is the root.
shadcn's `chart-1` to `chart-5` are root 01's shades, and `data-chart-palette="NN"` on a container points them at root NN's.

Ratios rather than absolute differences, so a dark root's shades stay above zero lightness.
A preset seed uses the same ratios; its own chart ramp reaches only `--chart-1` to `--chart-5` (DT-027).
Over a fixed absolute ramp per hue, or no tonal families.

#### Because

One recipe gives every category the same family structure, and the ratios came from a ramp designers already use.

#### Unless

A brand states its own shades (DT-005).

## Consequences

### Pros

- Every root has a tonal family with no extra input.

### Cons

- To revisit: the ratios come from one hue's ramp.
  Tailwind's ramps drift hue and chroma differently per hue (yellows warm as they darken, blues do not).
  So teal's +7° drift and chroma curve are applied to hues they do not suit.
- To revisit: shades only ever get darker, by up to half the root's lightness.
  So a mid or dark root's deep shades go muddy, and in dark mode they sink into the background.
- To revisit: no shade is solved for contrast against the ground or against its neighbours.
