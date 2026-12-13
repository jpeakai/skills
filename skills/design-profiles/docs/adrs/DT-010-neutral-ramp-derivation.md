---
type: Architecture Decision
schemaVersion: 2
title: neutrals follow the page and step to shadcn/ui's separation ratios
description: Unstated neutrals take the page's hue and step from its lightness
tags: [colour, defaults]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-010: neutrals follow the page and step to shadcn/ui's separation ratios

## Relates to

- [DT-004](DT-004-one-colour-complete-seed.md) (defaults).
- [DT-005](DT-005-seed-overrides-any-value.md) (a stated value feeds later derivations).
- [DT-009](DT-009-oklch-full-precision.md) (OKLCH).
- [DT-011](DT-011-border-derivation.md) (borders).
- [DT-012](DT-012-brand-roles-derivation.md) (brand-tinted surfaces).

## Decision

### The lens

#### Given

A seed may state `--background` (DT-005), and every unstated neutral must then derive from it.
Equal steps in OKLCH lightness do not look equal next to black: OKLCH lightness has no toe, so 0.12 above `#000000` renders as `#060606`.
shadcn/ui's neutral themes and Material 3's surface containers separate their surfaces from the page by near-constant contrast ratios.
A card sits at about 1.1:1 in both modes.

#### We prefer

The page is the stated background, or else a pure grey at the reference lightness (0.97 light, 0.15 dark).
Every unstated neutral takes the page's hue and chroma (pure grey on a grey page), and steps from the page's lightness:

| Role | Rule | Default |
|---|---|---|
| `background` | stated, else the reference | 0.15 dark, 0.97 light |
| `card` | the nearest step lighter than the page reaching the separation ratio; stops at white | 1.10:1 |
| `muted` | the nearest step lighter (dark) or darker (light) than the page reaching the separation ratio | 1.30:1 dark, 1.10:1 light |
| `foreground` | 0.90 toward text | |
| `muted-foreground` | 0.65 toward text | |
| `faint-foreground` | nearest the page that still reaches 4.5:1 on every ground | solved |

The ratios are shadcn/ui neutral's own: on its pages this rule rebuilds `#171717` card and `#262626` muted exactly.
Over a fixed reference that ignores the stated page, offsets in OKLCH lightness, and fixed offsets in a toe-corrected lightness.

#### Because

A separation ratio is measured on the colours as displayed.
So a step stays visible next to black as well as white, where fixed lightness steps collapse.
shadcn/ui already uses these ratios to make its reasonable defaults, so following its conventions keeps a profile at home in any shadcn project (DT-007).

#### Unless

A brand states its own neutrals (DT-005), which then hold.

## Consequences

### Pros

- A stated page, tinted or black, gets visible, in-key surfaces with no other value stated.
- On shadcn's own pages the defaults match shadcn exactly.

### Cons

- Solving is a search, not an offset.
  It is closed-form for greys, and bounded to 1,000 steps.
- On a white page the light card cannot step lighter, so it equals the page, as shadcn's card does.
- To revisit: dark-mode `foreground` clamps to pure white, which glares on near-black.
