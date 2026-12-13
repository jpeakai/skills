---
type: Architecture Decision
schemaVersion: 2
title: a showcase is a gallery or a single brand, never a mixture; a brand switch keeps the mode
description: A single-brand file carries no other brand's values
tags: [showcase]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/showcase.py
  - skills/richdocs/web/richdocs-ui/src/showcase/
---

# RD-022: a showcase is a gallery or a single brand, never a mixture; a brand switch keeps the mode

## Relates to

- [RD-023](RD-023-showcase-visual-test-bench.md) (the showcase is the visual test bench).
- [RD-004](RD-004-vendored-stencil-zip.md) (the stencils its diagrams use).

## Decision

### The lens

#### Given

One artefact was asked to do two jobs.
Comparing brands needs every brand in one switchable page; handing someone a brand reference must contain that brand and nothing else.
Shipping a client a page with another brand's palette inside it is not acceptable, even if it is not displayed.
Forcing each brand's own mode on every switch flipped the mode under the reader, so dark could not be compared with dark.

#### We prefer

`showcase.py` with no `--theme` or `--profile` emits a gallery: every installed brand embedded, a brand switcher and a light or dark toggle.
One `--theme` or `--profile` emits that brand alone: no switcher, and no other brand's CSS or values in the file.
The opening brand's `--default-mode` sets the first mode; a later brand switch keeps the current mode, and only the mode toggle changes it.

Architecture diagrams are composed from the vendored stencils and carry their `mxfile` source, so they re-open in diagrams.net as real shapes.
A missing stencil id fails the build.
Over one artefact that hides other brands' content, or each brand forcing its own mode on selection.

#### Because

When one artefact serves two audiences with incompatible containment rules, emit two artefacts; do not hide content and call it isolation.
A comparison control changes one variable at a time.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- A single-brand showcase is safe to hand to a client; a test asserts no other brand's name appears in it.
- Brands can be compared in the same mode.

### Cons

- Every brand's theme.css is scoped to `:root[data-brand="<name>"]` in a gallery, and its `@import`s are hoisted and emitted once.
- The scoper handles theme.css as the producer writes it, not arbitrary CSS.
- A brand may first appear in a mode other than its default.
