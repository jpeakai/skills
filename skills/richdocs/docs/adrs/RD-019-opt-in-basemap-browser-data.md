# RD-019: a map may opt into a real basemap; a page may compute its own data in-browser

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-017 |
| **Relates to** | extends RD-018 |
| **Enforced in** | `web/richdocs-ui/`, `resources/rich-blocks.md` |

## Decision

### The lens

#### Given

A geo map showed no dark tiles, and the user wanted the vector dark basemap of their reference app.
They also wanted to prove the data-to-transform half of the pipeline: query complex data, feed the result to a block.

#### We prefer

Two opt-ins that keep the defaults untouched:

1. A `map`-view deckgl block gains `basemap` (raster, a deck `TileLayer`) and `basemapStyle` (a vector GL style: MapLibre owns the map and camera, deck rides as a `MapboxOverlay`). Both are free and keyless; the vector path is preferred.
2. A page may run duckdb-wasm (in-browser OLAP SQL, CDN ESM, a bundle that needs no COOP or COEP) and drive any block from the result rows.

Over making a basemap or a data engine part of the default.

#### Because

A basemap and a data engine are environment degradations, never requirement ones: default to no dependency and let a caller opt into the heavier path explicitly.
When a raster tile layer works for one reader but blanks for another, reach for the library whose loader is battle-tested (MapLibre) before hand-tuning tiles.

#### Unless

A document requires the basemap or the data engine to make its argument; then it opts in.

## Consequences

### Pros

- Defaults stay dependency-free; real tiles and in-browser SQL are one option away.

### Cons

- The opt-in paths need extra CDN loads and network access.
