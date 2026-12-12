---
type: Architecture Decision
schemaVersion: 2
title: every diagram opens full screen and zooms deep; a plain wheel always scrolls the page
description: Readers zoom inside a modal, so page scrolling is never captured
tags: [diagrams]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/web/richdocs-ui/src/components/docs/diagram-zoom/
---

# RD-021: every diagram opens full screen and zooms deep; a plain wheel always scrolls the page

## Relates to

- [RD-007](RD-007-generator-and-ui-build.md) (one Registry Component for both pages).

## Decision

### The lens

#### Given

Only pictures could once be expanded, with no zoom, and never a Cytoscape.js graph.
A plain wheel could not zoom anything, so a complex diagram stayed unreadable.

#### We prefer

The `diagram-zoom` component, run by the viewer and the showcase.
An SVG or image opens in a modal on click.
A graph opens from its own "Full screen" button, because a click inside a graph drags nodes.
In the modal the wheel zooms about the cursor, up to 40 times the fitted view, and a drag pans.

An SVG zooms through its `viewBox`, so it stays vector-sharp.
A graph is a second, fully interactive copy built from the first one's elements and style.
In the page, only Ctrl or Cmd + wheel zooms a diagram in place, never wider than its fit.
A trackpad pinch arrives as exactly this.
Over a plain-wheel zoom in the page.

#### Because

A long document must never trap the reader inside a diagram.
A new diagram kind opens full screen and zooms by the same rules, through this component.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- A plain wheel always scrolls the page, and every diagram kind can be read in detail.

### Cons

- The graph renderer exposes its instance and style on its element (`__rdCy`, `__rdCyStyle`).
- Cursor tracking and the graph copy need a real browser to check.
