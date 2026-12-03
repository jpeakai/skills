# ADR-005: Pinned CDN, lazy canvas loads, no vendoring of JS libs

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-005 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | - |
| **Enforced in** | `scripts/md2html.py`, `resources/serving.md` |

## Decision

### The lens

#### Given

Vendoring cytoscape/plotly/mermaid (about 5 MB or more) into every output dir was rejected; local viewing has network; offline is announced degradation.

#### We prefer

Exact-version jsdelivr pins (table in `serving.md`); cytoscape/plotly injected only when a doc uses their blocks; fetch failures console.error and render visible error blocks.
Over vendoring the JS libraries.

#### Because

Output stays small, and a failed fetch is visible rather than silent.
Bump a pin deliberately (test all three block types), never by floating a major.

#### Unless

Fully offline viewing becomes a real requirement; then revisit with a `--vendor` flag.

## Consequences

### Pros

- Output dirs stay small; libraries load only when used.

### Cons

- Fully offline viewing is out of scope for v1.
