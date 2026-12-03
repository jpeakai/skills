# ADR-027: the gate scores a diagram on the theme's surface

| Field | Value |
|---|---|
| **Status** | Superseded, 2026-12-03 |
| **Provenance** | ADR-027 in the richdocs ADR log (resources/adr-log.md), 2026-10-16 |
| **Relates to** | refines ADR-026; superseded by ADR-030 (Slopstopper scores the actual diagram canvases through `--lint-config`) |
| **Enforced in** | `scripts/md2html.py`, `SKILL.md` |

## Decision

### The lens

#### Given

The viewer draws every diagram inside `.rd-canvas`, whose background is the theme's `surface`.
The lint scored page-backed colours on GitHub's page, so ADR-026 sent agents to `color_contrast.ts` to check the page-backed sequence variables against `surface` by hand.
`@jpeakai/mermaidjs-lint` 0.6.0 takes `--canvas-light` and `--canvas-dark`.

#### We prefer

The gate runs lint 0.6.0 with `--profile github` and the rendered theme's light and dark `surface` as the canvas.
`md2html.py --lint-flags` prints those flags for the theme it would render, project overrides included, and `SKILL.md` spells out the default `osakanights` flags.
`--profile github` is explicit, because the viewer honours declared label colours and the lint refuses a canvas under `mkdocs-material`.
The manual `color_contrast.ts` check for page-backed sequence colours is gone.
Over scoring diagrams against GitHub's page.

#### Because

Score a gate against the surface the renderer actually paints, read from the same tokens the renderer reads, never a copied colour.

#### Unless

The renderer stops drawing diagrams on the theme's surface.

## Consequences

### Pros

- Translucent fills, edge label boxes and every page-backed sequence pair are gated on the page a reader sees, in one run.

### Cons

- A brandpack with no `surface` crashes `--lint-flags`.
