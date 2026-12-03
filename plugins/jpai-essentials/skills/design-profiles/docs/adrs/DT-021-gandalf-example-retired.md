# DT-021: three scraped brands test the defaults; the gandalf example retires

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer direction to remove the gandalf theme completely, 2026-12-03 |
| **Relates to** | supersedes in part DT-019 (gandalf as a shipped seed and a scraped brand under test) |
| **Enforced in** | `resources/examples/`, `scripts/seed_css.test.ts`, `SKILL.md` |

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
