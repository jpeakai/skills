---
type: Architecture Decision
schemaVersion: 2
title: brand roles are solved from the one colour so text on them and they on the ground stay legible
description: Primary and its companion roles are solved for legibility from one fill
tags: [colour, defaults]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-012: brand roles are solved from the one colour so text on them and they on the ground stay legible

## Relates to

- [DT-004](DT-004-one-colour-complete-seed.md) (one colour is a complete seed).
- [DT-007](DT-007-shadcn-superset-one-vocabulary.md) (shadcn's vocabulary and meanings).
- [DT-008](DT-008-defaults-maximise-contrast.md) (maximise contrast).
- [DT-009](DT-009-oklch-full-precision.md) (OKLCH).
- [DT-010](DT-010-neutral-ramp-derivation.md) (separation ratios).

## Decision

### The lens

#### Given

The seed's colour is the brand fill, `--primary`, and every interactive and brand-tinted role must derive from it.
shadcn/ui's defaults are the baseline consumers expect: `ring` is set per mode, and components pair `focus-visible:border-ring` with the ring.
shadcn sets `accent` equal to `secondary`, but a menu can show a selected item and a hovered item at once.
WCAG 2.2 asks 3:1 of a focus indicator against adjacent colours (SC 1.4.11).

#### We prefer

| Role | Rule | Reason |
|---|---|---|
| `primary` | a stated fill is verbatim in its mode; otherwise lightness is solved, holding hue and chroma, until text on it reaches 7:1 and it reaches 3:1 on every ground | AAA text on the brand's own fill (WCAG 2.2 SC 1.4.6), and a fill visible as a shape (SC 1.4.11) |
| `primary` from a bare hue | the hue's cusp: the lightness and chroma of its most colourful in-gamut point, then solved as above | the purest colour the hue offers |
| dark `primary` | solved the same way when only the light fill is stated | |
| `primary-foreground` | black or white, whichever has more contrast on the fill | |
| `primary-border` | each mode's own fill, lightness solved to 3:1 on every ground | a brand edge visible as a shape (SC 1.4.11) |
| `link` | the fill's hue, lightness solved to 4.5:1 on every ground | AA text (SC 1.4.3) |
| `primary-subtle` | the fill at 16% alpha over `background`, baked opaque | a brand wash light enough for text |
| `secondary` and `selected` | each mode's own fill hue at 44% of its chroma, stepped from the page toward text to the separation ratio a 0.07 lightness step gives on the default page (1.14:1 dark, 1.24:1 light) | Material 3: secondary chroma 16/36 of primary, `secondaryContainer` 0.068 L from its surface. A ratio, not an offset, so the step stays visible on a black page (DT-010) |
| `accent` | the `selected` tint stepped on to 1.31:1 dark, 1.45:1 light | hover must stay distinct from selection; shadcn's `accent` equal to `secondary` made a hovered menu item look selected in review |
| `ring` | the same as `primary-border` | shadcn/ui sets `ring` per mode and draws the focused border in it; brand colour makes the ring a tasteful accent |

Over fixed lightness for the brand roles, or a second required colour.
Over shadcn's neutral `ring`, an `accent` equal to `selected`, or tints taken from the light fill in both modes.

#### Because

Solving lightness and holding hue keeps the brand's identity while guaranteeing contrast.
Following shadcn's behaviour with brand-coloured accents gives consumers familiar components that still carry the brand.

#### Unless

A brand states any of these roles (DT-005); its value holds and later roles derive from it.
The contrast rule wins wherever brand colour on an accent would fail its target, such as the ring's 3:1.

## Consequences

### Pros

- Any brand colour yields legible fills, links and selection states.

### Cons

- Solving the fill to 7:1 inverse text can move a mid-tone brand colour well away from the colour the brand uses.
