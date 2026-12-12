---
type: Architecture Decision
schemaVersion: 2
title: one brand colour is a complete seed; reasonable defaults derive everything else
description: Stating only the primary colour builds a whole profile
tags: [defaults]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-004: one brand colour is a complete seed; reasonable defaults derive everything else

## Relates to

- [DT-005](DT-005-seed-overrides-any-value.md) (a seed may override any value).
- [DT-009](DT-009-oklch-full-precision.md) to [DT-014](DT-014-golden-walk-derivation.md) (how each default is derived).

## Decision

### The lens

#### Given

Most brands start from one colour, often scraped from a website.
A profile still needs every role and surface in both modes.

#### We prefer

A seed of one colour, `--primary`, is enough.
Curation derives every other value from it by the rules in DT-009 to DT-014.
A bare hue is also accepted (`--brand-hue`); the fill then takes the hue's most colourful in-gamut point (DT-012).
Non-colour parameters default to:

| Parameter | Default | Reason |
|---|---|---|
| `--radius` | 12px | a soft corner that reads as modern without looking like a pill |
| `--pill` | 999px | fully round; a square brand states 0 |
| `--font-heading`, `--font-sans` | `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | no web-font download, native on every platform |
| `--font-mono` | `ui-monospace, 'SF Mono', Menlo, Consolas, monospace` | the platform's own code face |
| `--default-mode` | light | |

Over requiring a full palette, or a second brand colour, before a profile can exist.

#### Because

A single colour is the least an author can know about a brand, and good defaults make that enough.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Any brand colour yields a complete, usable profile at once.

### Cons

- The defaults carry the whole design for a one-colour seed, so a weak default shows on every such brand (DT-019 tests them).
