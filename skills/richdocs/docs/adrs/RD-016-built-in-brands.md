---
type: Architecture Decision
schemaVersion: 2
title: five built-in brands; osakanights and v2ai render exactly, three scraped brands test the defaults
description: Two exact brands and three default-testing brands ship with the skill
tags: [theming, examples]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/resources/themes/
  - Makefile
---

# RD-016: five built-in brands; osakanights and v2ai render exactly, three scraped brands test the defaults

## Relates to

- [RD-010](RD-010-one-theme-css-per-page.md) (each built-in is the producer's build).
- [RD-024](RD-024-showcase-construction-from-seed.md) (each built-in ships its seed.css).
- Applies design-profiles DT-019 and DT-021.

## Decision

### The lens

#### Given

osakanights is the maintainer's own customised theme, and v2ai is a company brand pack.
fernline, freshgreens and locomotif were derived from web scraping.
design-profiles ships exactly these five example seeds; it no longer ships gandalf (DT-019, DT-021).

#### We prefer

Five built-in brands, each the producer's build of its example seed.
osakanights and v2ai render exactly as their brands intend, checked in the showcase.
fernline, freshgreens and locomotif are tests of the reasonable defaults.
Over holding every brand to the same exact standard, or keeping a brand whose seed the producer no longer ships.

#### Because

The two real brands prove richdocs can carry a personal theme and a company brand through a profile without loss.
The scraped brands matter less in themselves; their value is in exercising the defaults across varied inputs.
Every built-in theme is a producer build (RD-010), so a brand without a seed cannot stay.

#### Unless

Another real brand needs exact support, which then joins osakanights and v2ai; or the maintainer restores a seed, and its brand returns with it.

## Consequences

### Pros

- Effort goes first to the brands in real use, and the built-ins match the producer's examples exactly.

### Cons

- A scraped brand can look different from its source where the defaults decide.
