---
type: Architecture Decision
schemaVersion: 2
title: three scraped brands test the defaults; the gandalf example retires
description: Five example seeds ship, three of them scraped brands
tags: [examples]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/design-profiles/resources/examples/
  - skills/design-profiles/scripts/seed_css.test.ts
  - skills/design-profiles/SKILL.md
---

# DT-021: three scraped brands test the defaults; the gandalf example retires

## Relates to

- Supersedes in part [DT-019](DT-019-exact-brands-test-defaults.md) (gandalf as a shipped seed and a scraped brand under test).

## Decision

### The lens

#### Given

DT-019 shipped six example seeds: two exact brands and four scraped brands that test the reasonable defaults.
The maintainer wants the gandalf theme gone from every skill.
fernline, freshgreens and locomotif still vary the inputs the defaults see.

#### We prefer

Five example seeds: osakanights and v2ai rendered exactly, and fernline, freshgreens and locomotif as the scraped brands that test the defaults.
The gandalf seed leaves `resources/examples/`, the scraped-brands test list and the `init --example` choices.
Over keeping a fourth scraped brand the maintainer no longer wants shipped.

#### Because

Three scraped brands still exercise the defaults across varied colours and fonts, and every shipped example is one the maintainer chooses to keep.

#### Unless

The defaults need a kind of input none of the remaining scraped brands provides; a new example seed joins them.

## Consequences

### Pros

- The examples, showcase and tests carry only brands the maintainer wants shipped.

### Cons

- One fewer input exercises the reasonable defaults.
