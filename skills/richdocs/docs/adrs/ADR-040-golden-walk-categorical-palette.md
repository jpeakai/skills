# ADR-040: the categorical palette is the profile's Golden Walk, with five shades per colour

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer direction while aligning the decision logs with design-profiles |
| **Relates to** | extends ADR-023; applies design-profiles DT-032 |
| **Enforced in** | `scripts/md2html.py`, `web/richdocs-ui/src/theme/` |

## Decision

### The lens

#### Given

ADR-023 gives a brand one categorical palette, `canvas.plotly.<mode>.series`.
Categorical colour is a visual information practice: it encodes categorical distinctions wherever information is drawn, across every chart, graph and diagram surface richdocs renders (Plotly, Cytoscape, Mermaid, draw.io, deck.gl and any surface added later).
design-profiles derives a Golden Walk from the brand's primary colour: categorical roots with five shade variants each (DT-032).

#### We prefer

The profile's Golden Walk, roots and their five shades, as the categorical palette available to every surface that encodes categories.
Over a categorical palette defined separately in the brandpack.

#### Because

One palette derived from the brand keeps categories consistent and on-brand across every surface, and the shades give each category a family of related colours.

#### Unless

A brand states its own categorical colours, which the profile then carries instead (design-profiles DT-028).

## Consequences

### Pros

- Every surface draws categories from one brand-derived palette, shades included.

### Cons

- Each surface must map its categorical encoding onto this palette.
