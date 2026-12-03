# ADR-035: the showcase is built by the UI Build, and the classic helpers retire

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-30 |
| **Provenance** | ADR-035 in the richdocs ADR log (resources/adr-log.md), 2026-11-30 |
| **Relates to** | extends ADR-022; extended by ADR-038 (the showcase is the visual test bench); supersedes in part ADR-034 and ADR-008 |
| **Enforced in** | `web/richdocs-ui/`, `scripts/showcase.py`, `assets/showcase.html` |

## Decision

### The lens

#### Given

The showcase inlined `viewer-toc.js`, `viewer-zoom.js`, `viewer-cytoscape.js` and `viewer-deckgl.js` while the viewer had moved to the jpeakai/ui components.
Two implementations of one behaviour can drift, and the showcase was the last reader of the classic files.

#### We prefer

`web/richdocs-ui/` builds `assets/showcase.html` (the shell, the only showcase file with `{{...}}`), `assets/showcase.bundle.js` and `assets/showcase.bundle.css` in a second Vite build.
`showcase.py` injects one `#sc-payload` JSON block, the brands' scoped `theme.css` and the bundle.
The classic helpers, `showcase.js`, `showcase.css` and their happy-dom tests retire; the component suites in jpeakai/ui cover that behaviour.
`src/theme/canvas.ts` maps a brandpack onto the canvas themes for both pages.
The showcase still shares the viewer's sidebar, folds and zoom, now as the same Registry Components.
Over a showcase running copies of the viewer's components.

#### Because

A page that demonstrates a component must run that component, never a copy of it.
Retire the copy in the same change that moves its last reader.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- The showcase demonstrates exactly what the viewer runs.

### Cons

- The showcase depends on the UI Build for every change.
