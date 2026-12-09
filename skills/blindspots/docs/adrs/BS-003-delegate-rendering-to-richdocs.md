---
type: Architecture Decision
title: The RichDocs Explainer is filled from a template and rendered by the richdocs skill
description: blindspots owns the RichDocs Explainer's content and delegates structure gates, lint and rendering to richdocs
tags: [blindspots, documentation]
status: accepted
accepted_on: 2026-12-09
provenance: Issue 79 names a richdocs explainer as the output and requires it to pass the richdocs structure and lint gates; the maintainer asked to delegate rendering rather than duplicate it.
enforced_in:
  - skills/blindspots/SKILL.md
  - skills/blindspots/resources/explainer-template.md
---

# BS-003: The RichDocs Explainer is filled from a template and rendered by the richdocs skill

## Decision

### The lens

#### Given

`/richdocs` already owns heading numbering, the one-visual-per-section rule, the Slopstopper source lint and HTML rendering.
`/blindspots` and `/richdocs` may ship in different Plugins.

#### We prefer

A `/blindspots` template that fixes the RichDocs Explainer's sections, gated and rendered by `/richdocs`.
We prefer this over vendoring or restating the gates and renderer of `/richdocs`.

#### Because

One owner per gate keeps the gates from drifting apart.
Loading `/richdocs` by name rather than by path works whichever Plugin installs it.

#### Unless

`/richdocs` stops offering a Markdown structure gate and render route; then this skill needs its own output contract.

## Consequences

### Pros

- The RichDocs Explainer always meets the current `/richdocs` gates.
- This skill stays small.

### Cons

- The gates and rendering need `/richdocs` installed; without it the RichDocs Explainer cannot be delivered.
