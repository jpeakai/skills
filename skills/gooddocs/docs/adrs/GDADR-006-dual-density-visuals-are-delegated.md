---
type: Architecture Decision
schemaVersion: 2
title: "Visuals are curated dual-density; authoring delegates to mermaidjs-diagrams"
description: "gooddocs places visuals; mermaidjs-diagrams draws them"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/structure.md
---

# GDADR-006: Visuals are curated dual-density; authoring delegates to mermaidjs-diagrams

## Decision

### The lens

#### Given

The maintainer's practice is lots of diagrams to break up text walls and visually encode information.
Simplified diagrams are shown top-level, with ultra-detailed variants hidden in `<details><summary>` blocks (opt-in cascading detail).
The repo already has a dedicated `mermaidjs-diagrams` skill owning palette, WCAG contrast, and complexity gates.
Duplicating that knowledge here would drift.

#### We prefer

Delegating all diagram *authoring* to a subagent that invokes the `mermaidjs-diagrams` skill, over reimplementing its rules here.
gooddocs only decides where a visual earns its place and at what density.
`structure.md` rules 16-17 encode the technique: a diagram with a one-sentence prose summary, and a dual-density pair with inviting `<summary>` labels.

#### Because

When gooddocs needs a capability another skill owns (diagrams, TOCs via mdtoc), it orchestrates that skill: it never reimplements it.
New techniques enter as *placement rules* here, *rendering rules* there.

#### Unless

No other skill owns the capability.

## Consequences

### Pros

- Output from gooddocs inherits the gate guarantees without owning them.
- Diagram-style changes happen in one skill and propagate.

### Cons

- Authoring a diagram depends on the `mermaidjs-diagrams` skill.
