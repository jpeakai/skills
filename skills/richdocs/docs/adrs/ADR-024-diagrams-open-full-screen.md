# ADR-024: every diagram opens full screen and zooms deep

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-29 |
| **Provenance** | ADR-024 in the richdocs ADR log (resources/adr-log.md), 2026-09-29; replaced the click-to-expand lightbox |
| **Relates to** | - |
| **Enforced in** | `web/richdocs-ui/` |

## Decision

### The lens

#### Given

Only pictures could be expanded, with no zoom, and never a Cytoscape.js graph.
A plain wheel could not zoom anything, so a complex diagram stayed unreadable.
The showcase had no full-screen view at all.

#### We prefer

`viewer-zoom.js` (styles in `viewer-zoom.css`) is inlined by the viewer and the showcase.
An SVG or image opens in a modal on click; a graph opens from its own "Full screen" button, because a click inside a graph drags nodes.
In the modal the wheel zooms about the cursor, up to 40 times the fitted view, and a drag pans.
An SVG zooms through its `viewBox`, so it stays vector-sharp; a graph is a second, fully interactive Cytoscape.js copy built from the first one's elements and style.
In the page, only Ctrl or Cmd + wheel (a trackpad pinch arrives as exactly this) zooms a diagram in place, and never wider than its fit.
Over a plain-wheel zoom in the page.

#### Because

A long document must never trap the reader inside a diagram.
A new diagram kind opens full screen and zooms by the same rules, through this module.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- A plain wheel always scrolls the page.
- Every diagram kind can be read in detail.

### Cons

- The graph renderer exposes its instance and style on its element (`__rdCy`, `__rdCyStyle`).
- Cursor tracking and the graph copy need a real browser to check.
