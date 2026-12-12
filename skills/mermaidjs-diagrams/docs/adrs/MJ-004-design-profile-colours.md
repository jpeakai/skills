---
type: Architecture Decision
schemaVersion: 2
title: colours come from a design profile's theme.css, read by a local port of the resolver
description: Diagrams read a profile's colours instead of curating their own
tags: [colour]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/mermaidjs-diagrams/scripts/design_profile.ts
  - skills/mermaidjs-diagrams/SKILL.md
  - skills/mermaidjs-diagrams/resources/color_theming.md
  - skills/mermaidjs-diagrams/resources/color_palette_recipes.md
---

# MJ-004: colours come from a design profile's theme.css, read by a local port of the resolver

## Relates to

- [MJ-005](MJ-005-bundled-themes.md) (the bundled themes).
- Design-profiles DT-001 (single producer), DT-002 (seed.css to theme.css), DT-016 (categorical colour is general).

## Decision

### The lens

#### Given

design-profiles is the only producer of brand colour and writes one shared store of `theme.css` files.
A profile already sets every Mermaid theme variable in both modes, plus ten categorical roots with five shades each.
A skill never imports another skill's code.
A diagram in a Markdown Code Fence on GitHub cannot evaluate `var(...)`.

#### We prefer

`scripts/design_profile.ts`, a port of the design-profiles resolver and theme.css reader.
It finds the explicit profile or the project's `.default-profile` through the five-tier cascade and prints an `mmdc` config, a baked categorical palette, or lint configuration.
Authors assign categorical slots in order to meaningful categories, reuse the assignment across views, and paste resolved hex values into Mermaid.
Over a palette curated in this skill, a Golden Walk regenerated here, or an import of the producer's code.

#### Because

One producer owns palette values; consumers own semantic assignment and renderer verification.
A local reader keeps the skill self-contained at runtime.
`tests/test_design_profile_copies.py` holds the port to the producer's answers, so the copy cannot drift silently.

#### Unless

The producer becomes a published package the skill can depend on; then the port gives way to it.

## Consequences

### Pros

- Diagrams carry the project's brand with no palette work in the skill.
- Category colour means the same thing in every view.

### Cons

- Reading a profile needs `bun`.
- The port must follow every change to the producer's reader.
