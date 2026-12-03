# DT-007: theme.css is a shadcn/ui superset, and shadcn names are the only vocabulary

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only; two vocabularies for one set of roles mixed design languages |
| **Relates to** | DT-002 (theme.css is the output), DT-017 (canvas variables) |
| **Enforced in** | `scripts/profiles.ts`, `scripts/shadcn_profile.ts` |

## Decision

### The lens

#### Given

shadcn/ui defines a theme-variable contract that its components and much of the ecosystem read.

#### We prefer

theme.css supplies every shadcn variable in both modes: background and foreground pairs, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `chart-1` to `chart-5`, the sidebar set and `--radius`. `--accent` keeps shadcn's meaning, the hover tint.
A role shadcn lacks is an extension named in shadcn's grammar: a thing, `-foreground` for text on it, and plain modifiers such as `-subtle` and `-strong` (`link`, `faint-foreground`, `primary-subtle`, `border-strong`, `selected`, the categorical palette, canvas variables).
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
