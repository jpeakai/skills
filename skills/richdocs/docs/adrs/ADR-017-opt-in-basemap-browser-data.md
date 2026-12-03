# ADR-017: a map may opt into a real basemap; a page may compute its own data in-browser

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-017 in the richdocs ADR log (resources/adr-log.md), 2026-09-06 |
| **Relates to** | extends ADR-014 |
| **Enforced in** | `web/richdocs-ui/`, `resources/rich-blocks.md` |

## Decision

### The lens

#### Given

The showcase geo map "still showed no dark tiles", and the user wanted the vector dark basemap their reference app uses.
They also wanted a way to prove the DATA→TRANSFORM half of the pipeline: query complex data, feed the result to a block.

#### We prefer

Two opt-ins that keep the defaults untouched:

1. A `map`-view deckgl block gains `basemap` (raster, a deck `TileLayer`) and `basemapStyle` (a **vector GL style**: MapLibre owns the map and camera, deck rides as a `MapboxOverlay`). Both are free and keyless; the vector path is preferred.
2. A page may run **duckdb-wasm** (in-browser OLAP SQL, CDN ESM, mvp/eh bundle so no COOP/COEP) and drive any block from the result rows.

Over making a basemap or a data engine part of the default.

#### Because

A basemap and a data engine are both **environment degradations, never requirement ones**: default to no-dependency (brand canvas, seeded data), and let a caller opt into the heavier, more capable path explicitly.
When a raster tile layer "works for me" but blanks for a user, reach for the library whose loader is battle-tested (MapLibre) before hand-tuning tiles: MapLibre's tile pipeline is robust where a hand-rolled raster layer can silently blank.

#### Unless

A document requires the basemap or the data engine to make its argument; then it opts in.

## Consequences

### Pros

- Defaults stay dependency-free.
- Real tiles and in-browser SQL are one option away.

### Cons

- The opt-in paths need extra CDN loads and network access.
