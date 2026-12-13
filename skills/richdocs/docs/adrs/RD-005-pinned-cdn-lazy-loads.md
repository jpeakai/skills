---
type: Architecture Decision
schemaVersion: 2
title: JS libraries load from exact CDN pins, lazily, never vendored
description: Each page fetches only the pinned libraries its blocks use
tags: [architecture]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/resources/serving.md
---

# RD-005: JS libraries load from exact CDN pins, lazily, never vendored

## Relates to

- [RD-017](RD-017-unpinned-slopstopper-gate.md) (the viewer's Mermaid pin and the gate).

## Decision

### The lens

#### Given

Vendoring Cytoscape.js, Plotly and Mermaid (about 5 MB or more) into every output directory was rejected.
Local viewing has network; offline is an announced degradation.

#### We prefer

Exact-version jsdelivr pins (table in `serving.md`), with a renderer injected only when a doc uses its block.
A fetch failure logs to the console and renders a visible error block.
Over vendoring the JS libraries.

#### Because

Output stays small, and a failed fetch is visible rather than silent.
Bump a pin deliberately, testing every block type it serves, never by floating a major.

#### Unless

Fully offline viewing becomes a real requirement; then revisit with a `--vendor` flag.

## Consequences

### Pros

- Output directories stay small; libraries load only when used.

### Cons

- Fully offline viewing is out of scope.
