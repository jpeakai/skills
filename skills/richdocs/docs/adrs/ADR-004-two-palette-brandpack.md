# ADR-004: Two-palette brandpack (chrome CSS vars + canvas JS palette)

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06; superseded in part |
| **Provenance** | ADR-004 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-008 (the FALLBACK_TOKENS hand-sync), ADR-023 (categoryColours) and ADR-042 (the brandpack as the theme carrier; both palettes now come from theme.css) |
| **Enforced in** | `assets/design-tokens.json`, `resources/rich-blocks.md` |

## Decision

### The lens

#### Given

Proven in the adaf sdag viewer; canvas renderers (cytoscape, plotly) cannot read CSS custom properties.

#### We prefer

One `design-tokens.json` carries both palettes; the template applies `themes.*` as CSS vars and feeds `canvas.*` into renderers; theme flip does both.
Data-encoding colours (`categoryColours`, status) are brand- and theme-invariant. *(Categories superseded by ADR-023.)*
Over hardcoded colours in the viewer.

#### Because

Any new themable surface gets a token in *one* of the two palettes by asking "can CSS reach it?"; never a hardcoded hex in `viewer.css` or `viewer.js`.
The sole exception is `.rd-error`, which must stay visible when token loading is the thing that failed.

#### Unless

Canvas renderers can read the theme's CSS variables; then the canvas palette need not live in JSON (design-profiles DT-030; profiles now do, ADR-041).

## Consequences

### Pros

- One file re-themes both chrome and canvases.
- The `FALLBACK_TOKENS` hand-sync hazard is retired by ADR-008: the fallback is read from `assets/design-tokens.json`, so there is only one copy of the default palette.

### Cons

- Every themable surface needs a token in the right palette.
