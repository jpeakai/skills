---
type: Architecture Decision
schemaVersion: 2
title: the stencil pack is a vendored zip, loaded in memory
description: Stencils are read from a vendored archive without unpacking it
tags: [vendoring]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/stencil.py
  - skills/richdocs/resources/stencil-library.md
---

# RD-004: the stencil pack is a vendored zip, loaded in memory

## Relates to

- [RD-003](RD-003-self-contained-vendoring.md) (the same vendoring posture).

## Decision

### The lens

#### Given

A draw.io extraction in another repository produced the icon library, and the user wants it on hand without depending on that repository.
GitHub renders SVG, so icons work in Markdown and HTML alike.

#### We prefer

`stencils.json.zip` and its `NOTICE` copied into `assets/`; `stencil.py` unzips in memory (`io.BytesIO`, `functools.cache`), located relative to `__file__`.
The extractor is not vendored; the refresh procedure is documented in `stencil-library.md`.
Over a runtime dependency on the source repository, or unzipping into the repo.

#### Because

It removes runtime coupling to the source repository.
When the pack needs new shapes, re-vendor the whole zip from the source extractor; never hand-edit entries or unzip into the repo.

#### Unless

The pack needs new shapes; then re-vendor the whole zip, never patch it.

## Consequences

### Pros

- No runtime coupling to the source repository.

### Cons

- About 3.4 MB in the repo (accepted).
- Re-extraction requires the source repository.
