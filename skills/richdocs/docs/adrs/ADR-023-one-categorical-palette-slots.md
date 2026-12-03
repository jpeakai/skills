# ADR-023: one categorical palette; a category is a slot

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-29 |
| **Provenance** | ADR-023 in the richdocs ADR log (resources/adr-log.md), 2026-09-29 |
| **Relates to** | extended by ADR-040 (the categorical palette is the profile's Golden Walk); supersedes in part ADR-004 (categoryColours) |
| **Enforced in** | `scripts/themecheck.py`, `web/richdocs-ui/` |

## Decision

### The lens

#### Given

"Chart series" and "category colours" were two names and two copies of one idea (`categoryColours` was a reordered subset of `series`, or unrelated AWS hues), a repeated source of confusion.

#### We prefer

A brand has ONE categorical palette, `canvas.plotly.<mode>.series`.
It colours chart series and every diagram category (Cytoscape.js compounds, Mermaid subgraphs, draw.io icons, embedding topics).
A category takes the next slot in a declared order (else first appearance), never cycles, and gets no colour past the last slot.
`categoryColours` is deleted, and `themecheck.py` fails any pack that ships it.
Over a second name-to-colour map for categories.

#### Because

A new encoding of "which kind of thing" takes palette slots.
Never add a second name-to-colour map.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Categories follow brand and mode, and pass the series gate.

### Cons

- A document with more categories than slots leaves the extras uncoloured.
