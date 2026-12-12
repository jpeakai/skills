---
type: Architecture Decision
schemaVersion: 2
title: Mermaid v12 is the minimum supported major version
description: Profiles paint and test against Mermaid 12 only
tags: [mermaid]
status: accepted, superseded in part by DT-022
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
  - consumers' Mermaid pins
---

# DT-018: Mermaid v12 is the minimum supported major version

## Relates to

- [DT-016](DT-016-categorical-colour-general.md) (categorical colour is general).
- [DT-017](DT-017-every-surface-painted.md) (every surface painted).
- [DT-020](DT-020-typescript-runtime.md) (Node 22.12 or later).
- Superseded in part by [DT-022](DT-022-mermaid-redux-colour-themes.md) (the redux colour themes replace `base`).
- Its `base` theme restored by [DT-023](DT-023-mermaid-frontmatter-base-group-tints.md).

## Decision

### The lens

#### Given

Mermaid 12 changed what a diagram looks like out of the box:

- ELK is bundled and is the default layout for flowchart, state, class, ER, requirement and use case diagrams, replacing dagre.
  `defaultRenderer` is removed in favour of `layout`.
- The `neo` look and the `redux-color` theme are the defaults for these diagrams:
  - flowchart, class, state and ER
  - requirement, sequence and use case
  - swimlane, Venn and agentflow
- The redux colour themes cycle a twelve-colour palette across subgraphs, classes, composite states and lanes: Mermaid's own categorical encoding.
- Theme, look and layout can be set per diagram type.
- It requires ES2024, Safari 17.4 or later and Node 22.12 or later.
- Colours are still hex only, and `base` is still the only theme whose variables can all be set.

A diagram laid out and coloured by Mermaid 11 therefore does not match the same diagram in Mermaid 12.

#### We prefer

Mermaid 12 as the minimum.
A profile paints Mermaid on the `base` theme with every theme variable set (DT-017).
Its categorical palette takes the place of Mermaid's twelve-colour cycle (DT-016).

`look` and `layout` are pinned explicitly rather than left to defaults.
Mermaid 12's out-of-the-box rendering, `redux-color` with `neo` and ELK, is the reference a profile's Mermaid output is compared against in the showcase.
Over supporting Mermaid 11 beside 12, or leaving theme, look or layout to Mermaid's defaults.

#### Because

One major version means one layout engine and one look to design and test against.
Mermaid 12 itself encodes categories with colour across groups, which a profile's categorical palette can carry on-brand.
Its Node floor matches the scripts' runtime (DT-020).

#### Unless

A consumer must render on a platform below Mermaid 12's floor.

## Consequences

### Pros

- Diagrams use ELK's layout and the current look, with brand colour in place of Mermaid's palette.

### Cons

- Consumers' Mermaid pins (the richdocs viewer and the lint) move from 11.17.2 to 12.x.
- Which theme variables carry the redux cycle on `base` is to be confirmed against Mermaid 12's source before the Mermaid block is rewritten.
  <!-- DEFERRED: base vs redux-color for per-group colour -> jpeakai/skills#64 -->
