---
type: Architecture Decision
schemaVersion: 2
title: a stated chart ramp stays in shadcn's five variables; the walk is always brand-led
description: A stated chart ramp never re-roots the categorical palette
tags: [colour, categorical]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
  - skills/design-profiles/scripts/shadcn_profile.ts
---

# DT-027: a stated chart ramp stays in shadcn's five variables; the walk is always brand-led

## Relates to

- Supersedes in part [DT-006](DT-006-preset-string-seed.md) (the preset's chart ramp seeding the walk).
- Extends [DT-005](DT-005-seed-overrides-any-value.md) (a seed may state any value).
- Extends [DT-014](DT-014-golden-walk-derivation.md) (the walk).
- Extends [DT-015](DT-015-categorical-shades-derivation.md) (the shades).

## Decision

### The lens

#### Given

Only shadcn/ui components read `--chart-1` to `--chart-5`; every other surface reads `--categorical-NN` and `--palette-NN-J`.
Before this record, a mode stating all five chart colours started the Golden Walk from its own `chart-1`.
That happened whether or not a preset wrote the seed.
On fernline, a hand-written blue chart ramp turned the brand's green category palette into pale blues.

#### We prefer

A stated `--chart-1` to `--chart-5` kept verbatim and confined to those five variables, with `--categorical-NN` and `--palette-NN-J` always derived from the brand fill.
An unstated chart ramp stays root 01's five shades (DT-014).
This holds for preset seeds too: the preset's chart ramp no longer seeds the walk.
Over a stated chart ramp re-rooting the categorical palette.

#### Because

A seed must never block specific taste (DT-005), and stating chart colours is a choice about shadcn's charts, not about every category on every surface.
Keeping the walk brand-led keeps every non-shadcn surface in key with the brand.

#### Unless

Another surface starts reading `--chart-1` to `--chart-5`.

## Consequences

### Pros

- A seed can tune shadcn's charts without moving the rest of the palette.
- One walk rule for every seed, with no preset provenance to detect.

### Cons

- A preset's categorical palette no longer echoes its chart ramp.
