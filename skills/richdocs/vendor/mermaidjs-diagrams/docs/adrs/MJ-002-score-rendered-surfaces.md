---
type: Architecture Decision
schemaVersion: 2
title: contrast is scored against the surface the renderer paints, in both modes
description: Labels are scored against what the reader sees behind them
tags: [contrast]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/mermaidjs-diagrams/SKILL.md
  - skills/mermaidjs-diagrams/resources/contrast_tooling.md
  - skills/mermaidjs-diagrams/resources/color_host_themed_renderers.md
  - skills/mermaidjs-diagrams/resources/color_theming.md
  - skills/mermaidjs-diagrams/scripts/design_profile.ts
---

# MJ-002: contrast is scored against the surface the renderer paints, in both modes

## Relates to

- [MJ-001](MJ-001-published-slopstopper-gates.md) (the gate that scores).
- [MJ-003](MJ-003-pair-calculator-stays.md) (pairs the gate does not certify).
- [MJ-004](MJ-004-design-profile-colours.md) (where canvas colours come from).

## Decision

### The lens

#### Given

A host can override what the author declared.
Material for MkDocs forces label text from its own CSS variables and ignores `classDef color:`.
An `erDiagram` paints a declared fill on alternate attribute rows only, so half of every entity sits on the theme's row colour.
A branded page is not GitHub's white or `#0d1117`.
A gate that scores the authored value instead of the painted one grants false confidence.

#### We prefer

Scoring each label against what the reader actually sees behind it, in light and dark.
Slopstopper scores GitHub's canvases by default; a profile-backed document adds its own canvases through native remark configuration from `design_profile.ts lint-config`.
A MkDocs Material page is scored with the plugin's `viewer: "mkdocs-material"` option and measured host colours; nothing auto-detects a host.
Entity rows, sequence groups and host overrides are also inspected in both rendered modes.
Over scoring declared fill against declared text, or one mode only.

#### Because

The reader sees the composited surface, not the source.
A diagram that passes on the wrong layer fails its job silently.

#### Unless

never; this one is unconditional.

## Consequences

### Pros

- A palette that reads in one host and mode but not another fails before it ships.
- A branded page is gated in the same run as every other check.

### Cons

- Host colours are measured by hand; a host that re-themes drifts until they are re-measured.
- No CLI flags exist for canvas or host, so a custom canvas needs a generated config file.
