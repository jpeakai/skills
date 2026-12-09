---
type: Architecture Decision
title: The explainer is filled from a template and rendered by the richdocs skill
description: blindspots owns the explainer's content and delegates structure gates, lint and rendering to richdocs
tags: [blindspots, documentation]
status: proposed
accepted_on:
provenance: Issue 79 names a richdocs explainer as the output and requires it to pass the richdocs structure and lint gates; the maintainer asked to delegate rendering rather than duplicate it.
enforced_in:
  - skills/blindspots/SKILL.md
  - skills/blindspots/resources/explainer-template.md
---

# BS-003: The explainer is filled from a template and rendered by the richdocs skill

## Decision

### The lens

#### Given

richdocs already owns heading numbering, the one-visual-per-section rule, the Slopstopper source lint and HTML rendering.
blindspots and richdocs may ship in different Plugins.

#### We prefer

A blindspots template that fixes the explainer's sections, gated and rendered by the richdocs skill.
We prefer this over vendoring or restating richdocs's gates and renderer.

#### Because

One owner per gate keeps the gates from drifting apart.
Loading richdocs by name rather than by path works whichever Plugin installs it.

#### Unless

richdocs stops offering a Markdown structure gate and render route; then this skill needs its own output contract.

## Consequences

### Pros

- The explainer always meets the current richdocs gates.
- This skill stays small.

### Cons

- The gates and rendering need the richdocs skill installed; without it the explainer cannot be delivered.
