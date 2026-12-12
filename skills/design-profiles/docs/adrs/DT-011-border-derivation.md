---
type: Architecture Decision
schemaVersion: 2
title: border is a text tint, solid in light and translucent in dark; border-strong is an opaque grey solved to 3:1
description: One border decorates and the other marks a functional boundary
tags: [colour, defaults]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-011: border is a text tint, solid in light and translucent in dark; border-strong is an opaque grey solved to 3:1

## Relates to

- [DT-010](DT-010-neutral-ramp-derivation.md) (neutrals).

## Decision

### The lens

#### Given

A decorative divider is exempt from WCAG; a functional boundary, such as an input's edge, needs 3:1 (WCAG 2.2 SC 1.4.11).
shadcn/ui's defaults use a solid light border (`oklch(0.922 0 0)`) and a translucent dark one (white at 10%), and this profile follows shadcn's behaviour.
Some surfaces cannot composite alpha: Mermaid takes only hex colours, and draw.io carries opacity as a separate style.

#### We prefer

| Role | Job | Rule | Default |
|---|---|---|---|
| `border` | decorative divider | the mode's `foreground` at alpha: flattened onto `background` in light mode, translucent in dark mode | 0.14, about 1.4 to 1.5:1 across grounds |
| `border-strong` (and `input`) | functional boundary | opaque grey nearest the ground that reaches 3:1 on every ground; the search starts 0.35 toward text | dark about `#6f6f6f`, light about `#868686` (on the default page) |

Every surface that cannot read alpha gets the tint flattened onto its ground.
Over one border role for both jobs.
osakanights and v2ai state their own borders, so this default shows only on brands that leave `--border` unstated, such as fernline, freshgreens and locomotif.

#### Because

The two jobs have different contrast duties, and a tint of the text colour stays in key with any ground.
Matching shadcn's solid-light, translucent-dark split keeps a profile familiar in any shadcn project; a border is not an accent, so it stays neutral.

#### Unless

A brand states its borders (DT-005).

## Consequences

### Pros

- Dividers stay quiet and boundaries stay visible on every ground.

### Cons

- The flattened tint differs per ground, so one alpha border has several opaque equivalents.
