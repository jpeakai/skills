# ADR-036: brand CSS reads shadcn variables, and the `--rd-*` names retire

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-01 |
| **Provenance** | ADR-036 in the richdocs ADR log (resources/adr-log.md), 2026-12-01 |
| **Relates to** | supersedes in part ADR-033 |
| **Enforced in** | `scripts/md2html.py`, `resources/themes/` |

## Decision

### The lens

#### Given

The UI Build writes shadcn variables, and the `--rd-*` aliases only kept the built-in `theme.css` files working.
Two names for one role let new CSS pick either, and an alias layer hides which one a theme really depends on.
ADR-033's brandpack keys stay.

#### We prefer

Themes read `--background`, `--foreground`, `--card`, `--primary`, `--link`, `--border`, `--radius`, `--pill` and the three `--font-*` families.
The richdocs extensions drop the prefix too: `--cat-N` and `--code-*`.
The aliases are gone, and `md2html.py` refuses a theme or profile CSS that reads a `--rd-*` variable, printing the rename.
Element ids and classes (`#rd-config`, `.rd-canvas`) keep their prefix, since they are not theme roles.
Over keeping the `--rd-*` aliases.

#### Because

Retire an alias by making the old name fail loudly, never by leaving it to resolve to nothing.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- One name per role in every theme.

### Cons

- A theme that reads an old name is refused until renamed.
