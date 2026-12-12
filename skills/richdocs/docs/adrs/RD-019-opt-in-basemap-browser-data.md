---
type: Architecture Decision
schemaVersion: 2
title: a map may opt into a real basemap; a page may compute its own data in-browser
description: Map tiles and in-browser queries are opt-ins that leave the defaults alone
tags: [blocks]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/web/richdocs-ui/
  - skills/richdocs/resources/rich-blocks.md
---

# RD-019: a map may opt into a real basemap; a page may compute its own data in-browser

## Relates to

- Extends [RD-018](RD-018-deckgl-block-is-projection.md).

## Decision

### The lens

#### Given

A geo map showed no dark tiles, and the user wanted the vector dark basemap of their reference app.
They also wanted to prove the data-to-transform half of the pipeline: query complex data, feed the result to a block.

#### We prefer

Two opt-ins that keep the defaults untouched:

1. A `map`-view deckgl block gains `basemap` and `basemapStyle`.
   `basemap` is raster, a deck `TileLayer`.
   `basemapStyle` is a vector GL style: MapLibre owns the map and camera, deck rides as a `MapboxOverlay`.
   Both are free and keyless; the vector path is preferred.
2. A page may run duckdb-wasm and drive any block from the result rows.
   It is in-browser OLAP SQL from a CDN ESM, in a bundle that needs no COOP or COEP.

Over making a basemap or a data engine part of the default.

#### Because

A basemap and a data engine are environment degradations, never requirement ones.
Default to no dependency and let a caller opt into the heavier path explicitly.
When a raster tile layer works for one reader but blanks for another, reach for the library whose loader is battle-tested (MapLibre) before hand-tuning tiles.

#### Unless

A document requires the basemap or the data engine to make its argument; then it opts in.

## Consequences

### Pros

- Defaults stay dependency-free; real tiles and in-browser SQL are one option away.

### Cons

- The opt-in paths need extra CDN loads and network access.
