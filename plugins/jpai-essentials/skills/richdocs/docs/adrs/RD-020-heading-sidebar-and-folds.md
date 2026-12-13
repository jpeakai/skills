---
type: Architecture Decision
schemaVersion: 2
title: a heading sidebar and section folds are navigation, derived from the document
description: Navigation is rebuilt from the headings on every render
tags: [navigation]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/web/richdocs-ui/src/components/docs/toc-sidebar/
  - skills/richdocs/web/richdocs-ui/src/viewer/renderer.ts
---

# RD-020: a heading sidebar and section folds are navigation, derived from the document

## Relates to

- [RD-001](RD-001-companion-not-replacement.md) (rebuilt on every render).
- [RD-002](RD-002-companion-stops-below-rung-4.md) (not rung 4).
- [RD-007](RD-007-generator-and-ui-build.md) (one Registry Component for both pages).

## Decision

### The lens

#### Given

Long companions had no navigation, and a sidebar patched into one generated page was erased by the next render (RD-001).
A plain index of the document's own headings has no home if every sidebar counts as rung 4 (RD-002).

#### We prefer

The `toc-sidebar` component builds a collapsible sidebar from the rendered `h1` to `h4` headings whenever a document has three or more.
It runs after the Markdown is parsed and before any Markdown Code Fence's RichBlock is upgraded.
Anchors are GitHub-style slugs, unique in document order (`setup`, `setup-1`), never reusing an id on the page.
Selecting an entry scrolls to the heading, records the fragment, marks it `aria-current` and moves focus.
The wide layout remembers collapsed or open (`richdocs-toc`).

Below 72rem the sidebar is a drawer that opens closed and closes on Escape, an outside tap or a choice.
Contents branches and article sections fold; the fold button sits beside its heading, never inside it, and navigating to a heading unfolds what hides it.
A folded body stays in the layout (`visibility: hidden`), so a diagram re-rendered while folded still measures a real width.
The viewer and the showcase run the same component with different options.
Over treating every sidebar as rung 4, or a navigation implementation per page.

#### Because

A feature derived wholly from the rendered document, and rebuilt on every render, belongs in the companion.
One module drives both pages, so they cannot drift; another page passes options, never forks it.
Anything a fold hides must stay measurable.

#### Unless

The sidebar starts holding state the Markdown does not, which makes it rung 4.

## Consequences

### Pros

- The sidebar is derived, never authored, in both output modes, and viewer and showcase navigation cannot drift.

### Cons

- Which heading is under the header needs a layout engine, so it is checked in a real browser.
- Folded content still occupies layout work.
