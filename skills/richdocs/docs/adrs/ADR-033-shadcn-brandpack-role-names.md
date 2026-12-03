# ADR-033: brandpack and CSS roles use shadcn names

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-03; superseded in part |
| **Provenance** | ADR-033 in the richdocs ADR log (resources/adr-log.md), 2026-11-03; applies root ADR-0004 |
| **Relates to** | superseded in part by ADR-036 (CSS variable names) and ADR-042 (the brandpack keys retire with the brandpack); supersedes in part ADR-012 (token names) |
| **Enforced in** | `scripts/md2html.py`, `scripts/themecheck.py` |

## Decision

### The lens

#### Given

Two of our words meant something else in shadcn.
Our `accent` was shadcn's `primary`; shadcn's `accent` is a hover tint.
Our `muted` was text; shadcn's `muted` is a background.
A shadcn reader wrote the wrong role and got no warning.
ADR-012's split of the brand colour into three jobs stays.

#### We prefer

Brandpack keys are `background`, `foreground`, `card`, `mutedForeground`, `primary`, `primaryForeground`, `link` and `border`; fonts are `heading`, `sans` and `mono`.
CSS variables follow: `--rd-background`, `--rd-foreground`, `--rd-card`, `--rd-muted-foreground`, `--rd-primary`, `--rd-primary-foreground`, `--rd-font-heading`, `--rd-font-sans`.
`link` stays as a named extension: readable brand text, which shadcn lacks.
`read_brandpack` refuses a pack with the old keys and prints the rename table.
A test fails any shared asset or built-in theme that sets text in `--rd-primary`.
Over the old `accent`, `onAccent`, `bg`, `fg`, `muted`, `surface`, `fonts.display` and `fonts.body` names.

#### Because

When a word already has a meaning in a system readers know, use it with that meaning or not at all.

#### Unless

shadcn changes the meaning of these words.

## Consequences

### Pros

- A shadcn reader writes the right role.

### Cons

- Packs with the old keys are refused until renamed.
