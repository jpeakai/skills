---
type: Architecture Decision
schemaVersion: 2
title: the showcase is the visual test bench for every theme and profile
description: Every theme is checked by eye in one place, in both modes
tags: [showcase, testing]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/showcase.py
  - skills/richdocs/web/richdocs-ui/src/showcase/
---

# RD-023: the showcase is the visual test bench for every theme and profile

## Relates to

- [RD-022](RD-022-showcase-gallery-or-single-brand.md) (gallery or single brand).
- [RD-016](RD-016-built-in-brands.md) (the brands it checks).
- [RD-024](RD-024-showcase-construction-from-seed.md) (every brand's construction Sankey).
- Applies design-profiles DT-017 and DT-019.

## Decision

### The lens

#### Given

A design profile covers many semantic roles across page chrome, components, charts, graphs and diagrams (DT-017).
The showcase renders brands in light and dark across every content type, and it can fall behind as roles grow.

#### We prefer

The showcase as the one place to check every theme visually, in light and dark, across all content types, as a neat and clean minisite.
It renders every role a profile defines, including a Sankey mapping seed values to the values derived from them.
shadcn/ui components are shown in the colour roles each one uses.
Over judging themes and profiles from token files, tests or prose alone.

#### Because

Taste is judged by looking, and a role the showcase does not render is a role no one checks.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Every theme or profile change can be seen and approved in one place.

### Cons

- The showcase must grow with every new role.
