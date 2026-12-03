# ADR-014: a 3D block is a projection, and a visual claim must carry its own referent

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-014 in the richdocs ADR log (resources/adr-log.md), 2026-09-06 |
| **Relates to** | extended by ADR-017 (opt-in basemap) |
| **Enforced in** | `web/richdocs-ui/`, `resources/rich-blocks.md` |

## Decision

### The lens

#### Given

Two needs arrived together.
A doc had to explain **why a palette documented as "uniform chroma" was not uniform**: a 2D swatch row cannot show it, because the answer lives in a 3D space (a colour's chroma ceiling depends on its hue *and* its lightness).
And the block set was capped at graph (cytoscape) and chart (plotly), with no way to render a spatial or geographic argument at all.

#### We prefer

A ` ```deckgl ` block whose `layers[].type` is looked up on deck's global, so **every deck.gl layer works with no code change here**; the block is open by construction.
The specific part is one idea: **a colour space is just a function `rgb -> [x, y, z]`.**
Swap the projection and every mark moves; the data never changes.
One block serves both a gamut study (`OrbitView`) and a map (`MapView`): a layer only ever asks *where does this datum live*.
A datum carrying `hex` needs **neither position nor colour**: it is its own coordinate.
`map` view ships **no basemap by default**: the brand canvas is the basemap, no vendor key required (opt into real tiles via ADR-017's `basemap`/`basemapStyle`).
The spec carries the intent (`targetChroma`) and draws **two** rings: the requested circle against sRGB's lumpy blob.
Over a hand-rolled whitelist of layer types, and over inferring a shortfall from the rendered result.

#### Because

When a visualisation implies a *shortfall*, check what it is measuring the distance **from**.
A rendering can only show the values it is given; if the claim is "you did not get what you asked for", then **the request is data and must be in the spec**, never inferred from the result, which by definition only knows the outcome.
When adding a renderer, expose the *library's* type system rather than a hand-rolled whitelist; keep your own cleverness to the one transform the library lacks.

#### Unless

The library's own type system stops covering the layers a document needs.

## Consequences

### Pros

- Every deck.gl layer works without code changes.
- Clipping reads without a caption: it is where the requested circle escapes the sRGB blob.

### Cons

- The first render was *correct and told the wrong story*: spokes to the gamut ring read as "chroma denied" but measured **unused headroom**, so the spec had to carry `targetChroma`.
