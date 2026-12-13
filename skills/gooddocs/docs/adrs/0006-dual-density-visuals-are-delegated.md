---
type: Architecture Decision
title: "Visuals are curated dual-density; authoring delegates to mermaidjs-diagrams"
description: "gooddocs places visuals; mermaidjs-diagrams draws them"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/structure.md
---

# ADR-6: Visuals are curated dual-density; authoring delegates to mermaidjs-diagrams

## Context

The maintainer's practice: lots of diagrams to break up text walls and visually encode information.
Simplified diagrams are shown top-level, with ultra-detailed variants hidden in `<details><summary>` blocks (opt-in cascading detail).
The repo already has a dedicated `mermaidjs-diagrams` skill owning palette, WCAG contrast, and complexity gates; duplicating that knowledge here would drift.

## Decision

Structure.md rules 16-17 encode the technique (diagram + one-sentence prose summary; dual-density pair with inviting `<summary>` labels).
All diagram *authoring* is delegated to a subagent that invokes the `mermaidjs-diagrams` skill.
gooddocs only decides where a visual earns its place and at what density.

## Consequences

Gooddocs output inherits the gate guarantees without owning them; diagram-style changes happen in one skill and propagate.

## Lens

When gooddocs needs a capability another skill owns (diagrams, TOCs via mdtoc), it orchestrates that skill: it never reimplements it.
New techniques enter as *placement rules* here, *rendering rules* there.
