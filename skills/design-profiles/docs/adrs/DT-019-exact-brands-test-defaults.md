---
type: Architecture Decision
schemaVersion: 2
title: osakanights and v2ai must render exactly; the scraped brands test the defaults, all checked in the showcase
description: Two brands prove exact rendering and the scraped brands exercise the defaults
tags: [examples]
status: accepted, superseded in part by DT-021
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/resources/examples/
  - the richdocs showcase
---

# DT-019: osakanights and v2ai must render exactly; the scraped brands test the defaults, all checked in the showcase

## Relates to

- [DT-004](DT-004-one-colour-complete-seed.md) (defaults).
- [DT-005](DT-005-seed-overrides-any-value.md) (a seed may state any value).
- Superseded in part by [DT-021](DT-021-gandalf-example-retired.md) (the gandalf seed).

## Decision

### The lens

#### Given

Six example brands ship as seeds.
osakanights is the maintainer's own customised theme, v2ai is the maintainer's employer's brand, and fernline, gandalf, freshgreens and locomotif were scraped from websites.
Taste is judged by looking.

#### We prefer

- osakanights and v2ai: seeds that state whatever it takes for their theme.css to render exactly as the brands do.
- fernline, gandalf, freshgreens and locomotif: seeds that state little beyond their colour and fonts, so they exercise the reasonable defaults across varied inputs.
- The richdocs showcase as the bench where every brand is checked in light and dark across every content type.
  That includes a Sankey from seed values to derived values and shadcn/ui components shown with the roles they use.

Over holding every example to the same standard, or judging profiles from files and tests alone.

#### Because

The two real brands prove a profile can carry a personal theme and a company brand without loss.
The scraped brands are most useful as tests of the defaults.

#### Unless

Another real brand needs exact support; it joins osakanights and v2ai.

## Consequences

### Pros

- Effort goes to the brands in real use, and weak defaults show up on the scraped ones.

### Cons

- A scraped brand can differ from its website where the defaults decide.
