# ADR-011: A showcase is a gallery OR a single brand, never a mixture

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06; superseded in part |
| **Provenance** | ADR-011 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-032 (each brand honours its own defaultTheme on selection); extended by ADR-038 (the showcase is the visual test bench) |
| **Enforced in** | `scripts/showcase.py` |

## Decision

### The lens

#### Given

Two different jobs were being asked of one artefact: *compare brands* (needs every brand in one page, switchable) and *hand someone a brand reference* (must contain that brand and nothing else; shipping a client a page with a competitor's palette inside it is not acceptable, even if it is not displayed).

#### We prefer

`showcase.py` with no `--theme` emits a **gallery**: every installed brand embedded, a brand switcher, and a light/dark toggle; each brand honours its own `defaultTheme` on selection.
`--theme NAME` emits that brand **alone**: the switcher element is removed and no other brand's tokens or CSS are in the file. A test asserts the other brand's name does not appear anywhere in the artefact.

**Architecture diagrams** are composed from the vendored stencils and carry their own `mxfile` source in the SVG's `content` attribute, so they re-open in diagrams.net as **real AWS shapes**, not a flattened picture. A missing stencil id fails the build (escalators-not-stairs) rather than rendering an empty box.

Over one artefact that hides other brands' content.

#### Because

When one artefact is asked to serve two audiences with incompatible containment rules, emit two artefacts. Do not hide content and call it isolation.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- A single-brand showcase is safe to hand to a client.

### Cons

- Every brand's `theme.css` must be **scoped** to `:root[data-brand="<name>"]` so brands cannot leak in a gallery.
- `@import` cannot be scoped (legal only at the top of a sheet), so imports are hoisted out and emitted once.
- The scoper is a regex: fine for hand-written `theme.css`, not arbitrary CSS.
