# DT-016: categorical colour is general: any set of categories takes the palette in order, on every surface

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only; categorical colour is a visual information practice and is never narrowed |
| **Relates to** | DT-014 (the palette), DT-017 (every surface) |
| **Enforced in** | `scripts/profiles.ts`, `SKILL.md` |

## Decision

### The lens

#### Given

Colour is a channel for encoding categories wherever information is drawn: chart series, graph and diagram node classes, compound groups, lanes, map layers, legends.

#### We prefer

Any set of categories, on any surface, takes `--categorical-01`, `-02` and onward in order, with a root's shades for members, tones or bands within a category.
No per-meaning hues and no analysis of what a category means; status is a separate channel (DT-013).
Over palettes per element type or per library.

#### Because

One ordered palette makes the same category the same colour across every chart, graph and diagram in a document.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Categories read consistently across every surface.

### Cons

- Order carries no meaning, so authors assign categories to slots deliberately.
