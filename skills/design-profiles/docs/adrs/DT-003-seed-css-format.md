---
type: Architecture Decision
schemaVersion: 2
title: "seed.css is a shadcn theme in miniature: :root, .dark, the cascade and pass-through"
description: The seed is written in the shape of the theme it becomes
tags: [format]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/seed_css.ts
---

# DT-003: seed.css is a shadcn theme in miniature: :root, .dark, the cascade and pass-through

## Relates to

- [DT-002](DT-002-seed-css-to-theme-css.md) (seed.css in, theme.css out).
- [DT-005](DT-005-seed-overrides-any-value.md) (a seed may state any value).

## Decision

### The lens

#### Given

The seed is a minimal statement of presentation, and theme.css, its output, is a shadcn/ui superset (DT-007).

#### We prefer

seed.css written in the shape of the theme it becomes:

- A `:root` block holds light and mode-free values; a `.dark` block holds only what differs at night.
  No `light-dark()` pairs.
- `--primary` is the brand fill.
  Stated only in `:root`, it is the light fill and curation solves the dark one.
- Every other stated variable follows the cascade, so a `:root`-only value holds in both modes.
- Parameters are custom properties:
  - `--default-mode`
  - `--font-heading`
  - `--font-sans`
  - `--font-mono`
  - `--radius`, with an optional `.dark` value
  - `--pill`
- `@import` names web-font stylesheets.
- Any other custom property, and every flat element rule, passes through to theme.css verbatim.
  So layout such as type scale, measure and heading rules lives in the profile, not the consumer.
- Stated values come back verbatim in theme.css, `var()` relations included.

Over a seed format with a shape of its own that must be translated to read as the theme.

#### Because

A seed and its theme read side by side in one vocabulary.
`var()` keeps a relation (text on the fill is the page colour) where a copied value would lose it.

#### Unless

A value a consumer needs cannot be expressed as a declaration in `:root` or `.dark` or as a flat rule.

## Consequences

### Pros

- A seed reads like the theme it becomes, and layout travels with the brand.

### Cons

- Which names a seed uses for values that are not shadcn variables follows DT-005 and DT-007.
