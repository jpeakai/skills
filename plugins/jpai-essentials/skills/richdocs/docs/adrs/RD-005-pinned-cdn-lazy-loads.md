# RD-005: JS libraries load from exact CDN pins, lazily, never vendored

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-005 |
| **Relates to** | RD-017 (the viewer's Mermaid pin and the gate) |
| **Enforced in** | `scripts/md2html.py`, `resources/serving.md` |

## Decision

### The lens

#### Given

Vendoring Cytoscape.js, Plotly and Mermaid (about 5 MB or more) into every output directory was rejected.
Local viewing has network; offline is an announced degradation.

#### We prefer

Exact-version jsdelivr pins (table in `serving.md`); a renderer is injected only when a doc uses its block; a fetch failure logs to the console and renders a visible error block.
Over vendoring the JS libraries.

#### Because

Output stays small, and a failed fetch is visible rather than silent.
Bump a pin deliberately, testing every block type it serves, never by floating a major.

#### Unless

Fully offline viewing becomes a real requirement; then revisit with a `--vendor` flag.

## Consequences

### Pros

- Output directories stay small; libraries load only when used.

### Cons

- Fully offline viewing is out of scope.
