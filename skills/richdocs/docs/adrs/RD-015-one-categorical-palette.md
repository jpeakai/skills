# RD-015: one categorical palette, the profile's Golden Walk; a category is a slot

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-023 and ADR-040 |
| **Relates to** | RD-010 (theme.css carries the palette); applies design-profiles DT-014, DT-015 and DT-016 |
| **Enforced in** | `scripts/showcase.py`, `web/richdocs-ui/src/theme/`, `web/richdocs-ui/src/components/viz/` |

## Decision

### The lens

#### Given

"Chart series" and "category colours" were once two names and two copies of one idea, a repeated source of confusion.
Categorical colour is general: any set of categories takes the palette in order, on every surface (DT-016).
design-profiles derives ten categorical roots from the brand fill, each with five shades, and writes them into theme.css (DT-014, DT-015).

#### We prefer

One categorical palette per brand: the profile's Golden Walk, read from theme.css as `--plotly-colorway-NN` with its shades beside it.
It colours chart series and every diagram category (Cytoscape.js compounds, Mermaid subgraphs, draw.io icons, embedding topics) and any surface added later.
A category takes the next slot in a declared order (else first appearance), never cycles, and gets no colour past the last slot.
Over a second name-to-colour map for categories, or a palette defined per surface.

#### Because

One palette derived from the brand keeps categories consistent and on-brand everywhere.
Two categories sharing a hue would claim to be one, so slots never cycle.
A new encoding of "which kind of thing" takes palette slots; never add a second map.

#### Unless

A brand states its own categorical colours, which the profile then carries instead (design-profiles DT-005).

## Consequences

### Pros

- Categories follow brand and mode on every surface.

### Cons

- A document with more categories than slots leaves the extras uncoloured.
- Each surface must map its categorical encoding onto this palette.
