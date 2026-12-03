# ADR-041: a design profile reaches richdocs as theme.css, never as design-tokens.json

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer direction to drop design-tokens.json in favour of theme.css (design-profiles DT-030) |
| **Relates to** | extended to the built-in brands by ADR-042; applies design-profiles DT-030 and DT-037; supersedes in part ADR-028 (the DTCG lookup and the brandpack mapping of a profile), ADR-029 (the DTCG readers compared across runtimes) and ADR-031 (the matching DTCG tokens beside the compiled fallback) |
| **Enforced in** | `scripts/md2html.py`, `scripts/profile_resolver.py`, `web/richdocs-ui/src/theme/` |

## Decision

### The lens

#### Given

design-profiles now writes theme.css as a profile's only output (DT-030).
richdocs maps a profile's DTCG document onto its brandpack keys, and ships the OsakaNights fallback as theme.css plus matching DTCG tokens.
The viewer's canvases (Plotly, Mermaid, Cytoscape, deck.gl) already read the page's computed CSS variables on every render.

#### We prefer

A profile, including the compiled fallback, is injected as theme.css and read through CSS variables: chrome and canvases alike.
Python reads only what it needs before render, such as the default mode and the lint canvas colours, from theme.css's custom properties.
Over mapping a DTCG document onto the brandpack.

#### Because

The page renders theme.css anyway, so reading the same variables leaves nothing to keep in agreement.

#### Unless

A value richdocs needs before render cannot be read from theme.css's custom properties.

## Consequences

### Pros

- One profile file from producer to page.
- No brandpack mapping for profiles.

### Cons

- The built-in brands still use brandpacks (ADR-004, ADR-009) until that is decided separately.
- The cross-runtime reader tests (ADR-029) move from DTCG to CSS.
