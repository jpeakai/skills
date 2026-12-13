---
type: Architecture Decision
schemaVersion: 2
title: a 3D block is a projection, and a visual claim must carry its own referent
description: One block type projects data, whether a colour space or a map
tags: [blocks]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/web/richdocs-ui/src/components/viz/rich-canvas/
  - skills/richdocs/resources/rich-blocks.md
---

# RD-018: a 3D block is a projection, and a visual claim must carry its own referent

## Relates to

- [RD-019](RD-019-opt-in-basemap-browser-data.md) (opt-in basemap).

## Decision

### The lens

#### Given

A doc had to explain why a palette documented as "uniform chroma" was not uniform.
The answer lives in 3D, because a colour's chroma ceiling depends on its hue and its lightness.
The block set had no way to render a spatial or geographic argument.

#### We prefer

A ` ```deckgl ` block whose `layers[].type` is looked up on deck's global, so every deck.gl layer works with no code change here.
The specific part is one idea: a colour space is just a function `rgb -> [x, y, z]`.
Swap the projection and every mark moves while the data never changes.

One block serves a gamut study (`OrbitView`) and a map (`MapView`); a datum carrying `hex` is its own coordinate.
`map` view ships no basemap by default: the brand canvas is the basemap (RD-019 opts into real tiles).
The spec carries the intent (`targetChroma`) and draws two rings: the requested circle against sRGB's lumpy blob.
Over a hand-rolled whitelist of layer types, or inferring a shortfall from the rendered result.

#### Because

When a visualisation implies a shortfall, check what it is measuring the distance from.
A rendering only knows the outcome.
So if the claim is "you did not get what you asked for", the request is data and must be in the spec.
When adding a renderer, expose the library's type system; keep your own cleverness to the one transform the library lacks.

#### Unless

The library's own type system stops covering the layers a document needs.

## Consequences

### Pros

- Every deck.gl layer works without code changes.
- Clipping reads without a caption: it is where the requested circle escapes the sRGB blob.

### Cons

- A spec that omits `targetChroma` can render correctly and tell the wrong story: spokes to the gamut ring measure unused headroom, not clipping.
