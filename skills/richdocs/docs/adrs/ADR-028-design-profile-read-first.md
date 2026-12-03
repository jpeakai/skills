# ADR-028: a design profile is read first; the built-in themes are the fallback

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-10-17; superseded in part |
| **Provenance** | ADR-028 in the richdocs ADR log (resources/adr-log.md), 2026-10-17 |
| **Relates to** | superseded in part by ADR-029 (byte-identical resolver), ADR-031 (manual default-theme fallback), ADR-039 (the exact-accent example seeds clause) and ADR-041 (the DTCG lookup and brandpack mapping) |
| **Enforced in** | `scripts/md2html.py`, `scripts/profile_resolver.py` |

## Decision

### The lens

#### Given

A brand had to be hand-authored once per skill: a richdocs brandpack here, prose palettes in mermaidjs-diagrams.
The `design-profiles` skill now curates one profile per brand into a shared `.design-profiles/` store, as a DTCG 2025.10 resolver document carrying every surface already baked: chrome, Cytoscape, Plotly, deck.gl, Mermaid and draw.io.

#### We prefer

`md2html.py` looks for a profile before any theme.
`--profile` wins; an explicit `--theme` or `--tokens` beats the default profile; with none of the three, `.default-profile` applies; with no profile the themes run exactly as before.
The lookup is `scripts/profile_resolver.py`, a byte-for-byte copy of the design-profiles resolver, never an import.
`brandpack_from_profile` maps the profile onto this skill's brandpack keys as a rename, so the viewer keeps its schema; categories take the categorical slots in order as `canvas.plotly.<mode>.series` (ADR-023).
The brandpack is written under `tmp/richdocs/profile/<name>/` and renders through the same `Theme` path, so `--lint-flags` works unchanged.
`themecheck.py` never runs on a profile.
The built-in themes stay, hand-authored and gated, and design-profiles ships their exact-accent seeds as examples.
Over a brand authored separately in each skill.

#### Because

Read a shared artifact through a mapping that renames and never computes.
When a surface needs a value the profile lacks, add it to curation, not to the mapping.

#### Unless

A surface needs a value that only the consumer can compute.

## Consequences

### Pros

- One curated brand paints every richdocs surface, and the report says whether a profile or a theme was used.

### Cons

- `test_md2html.py` must cover the precedence, the mapping and a brandpack-schema superset check against a built-in theme.
