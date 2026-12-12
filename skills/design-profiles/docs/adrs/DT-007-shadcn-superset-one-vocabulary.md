---
type: Architecture Decision
schemaVersion: 2
title: theme.css is a shadcn/ui superset, and shadcn names are the only vocabulary
description: Seed, code, tests and showcase all use shadcn variable names
tags: [naming]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
  - skills/design-profiles/scripts/shadcn_profile.ts
---

# DT-007: theme.css is a shadcn/ui superset, and shadcn names are the only vocabulary

## Relates to

- [DT-002](DT-002-seed-css-to-theme-css.md) (theme.css is the output).
- [DT-017](DT-017-every-surface-painted.md) (canvas variables).

## Decision

### The lens

#### Given

shadcn/ui defines a theme-variable contract that its components and much of the ecosystem read.

#### We prefer

theme.css supplies every shadcn variable in both modes:

- background and foreground pairs
- `primary` and `secondary`
- `muted` and `accent`
- `destructive`
- `border` and `input`
- `ring`
- `chart-1` to `chart-5`
- the sidebar set
- `--radius`

`--accent` keeps shadcn's meaning, the hover tint.
A role shadcn lacks is an extension named in shadcn's grammar.
That grammar is a thing, `-foreground` for text on it, and plain modifiers such as `-subtle` and `-strong`.
The extensions are:

- `link` and `faint-foreground`
- `primary-subtle` and `border-strong`
- `selected`
- the categorical palette
- canvas variables

The same names are used in the seed, in curation's code, in tests and in the showcase.
Over an internal vocabulary translated to shadcn at the edge.

#### Because

A shadcn superset drops into any shadcn/ui project and themes its components as they are, and one vocabulary needs no translation table.

#### Unless

shadcn renames its roles; then every name follows in one move.

## Consequences

### Pros

- A name means the same thing in the seed, the code, the theme and the showcase.

### Cons

- Extensions must be named with care so they read as shadcn would name them.
