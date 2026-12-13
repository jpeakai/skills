---
type: Architecture Decision
schemaVersion: 2
title: themes read shadcn role names, the brand colour has three jobs, and `--rd-*` is refused
description: Fill, text on the fill and link text are three separate variables
tags: [theming, naming]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/web/richdocs-ui/
---

# RD-013: themes read shadcn role names, the brand colour has three jobs, and `--rd-*` is refused

## Relates to

- [RD-010](RD-010-one-theme-css-per-page.md) (theme.css carries the roles).
- [RD-014](RD-014-producer-owns-contrast-gate.md) (design-profiles gates their pairings).
- Applies design-profiles DT-007.

## Decision

### The lens

#### Given

One theme once shipped contrast-clean and completely off-brand.
Its yellow served both text and fills, but yellow is 1.64:1 on white, so the pack quietly substituted a cyan the brand does not own.
Two of the old role words meant something else in shadcn (`accent`, `muted`), and the old `--rd-*` aliases gave each role two names.
theme.css uses shadcn names as its only vocabulary (DT-007).

#### We prefer

Themes read these variables, with unprefixed extensions such as `--code-*`:

- `--background` and `--foreground`
- `--card` and `--border`
- `--primary` and `--link`
- `--radius` and `--pill`
- the three `--font-*` families

The brand colour has three variables:

- `--primary` is the fill with no text-contrast duty
- `--primary-foreground` is the text on it
- `--link` is the text-safe brand colour for headings and links, falling back to `--primary`

A brand with no text-safe accent sets `--link` to its ink and lets the accent reach text as a rule, never as a glyph.
`md2html.py` refuses a theme or profile CSS that reads a `--rd-*` variable and prints the rename; ids and classes (`#rd-config`, `.rd-canvas`) keep their prefix.
Over one accent asked to be both fill and text, the old role words, or keeping `--rd-*` aliases.

#### Because

When a design token cannot satisfy every job it is asked to do, the token is wrong: split it.
When a word already has a meaning in a system readers know, use it with that meaning or not at all.
Retire an alias by making the old name fail loudly, never by leaving it to resolve to nothing.

#### Unless

shadcn changes the meaning of these words.

## Consequences

### Pros

- A shadcn reader writes the right role, and every theme has one name per role.
- A test fails any shared asset that sets text in `--primary`.

### Cons

- A theme that reads an old name is refused until renamed.
