# ADR-043: five built-in brands; the gandalf brand retires

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer direction to remove the gandalf theme completely, 2026-12-03 |
| **Relates to** | supersedes in part ADR-039 (gandalf among the scraped brands); applies design-profiles DT-021 |
| **Enforced in** | `resources/themes/`, `assets/showcase.construction.json` |

## Decision

### The lens

#### Given

ADR-039 named six built-in brands, four of them scraped and rendered as tests of the reasonable defaults.
design-profiles no longer ships the gandalf example seed (DT-021), and richdocs already ships no gandalf theme.

#### We prefer

Five built-in brands: osakanights and v2ai rendered exactly, and fernline, freshgreens and locomotif as tests of the defaults.
The showcase's theme construction data is rebuilt without gandalf.
Over keeping a brand whose seed the producer no longer ships.

#### Because

Every built-in theme is the producer's build of an example seed (ADR-042), so a brand without a seed cannot stay.

#### Unless

The maintainer restores the gandalf seed in design-profiles; the brand returns with it.

## Consequences

### Pros

- The built-in themes and the showcase match the producer's examples exactly.

### Cons

- One fewer scraped brand tests the defaults in the showcase.
