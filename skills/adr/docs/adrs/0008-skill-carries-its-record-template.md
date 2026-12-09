---
type: Architecture Decision
title: "The preferred ADR format is a template the skill carries, not just a layout"
description: "The skill ships its own copy of the record template instead of describing one"
tags: [adr]
status: accepted
accepted_on: 2026-08-25
provenance: "Maintainer instruction, 2026-08-25; carried from the librarian when Decision Records became their own skill (ADR-25-decision-records-are-their-own-skill); reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/resources/adr_template.md
---

# ADR-8: The preferred ADR format is a template the skill carries, not just a layout

## Relates to

- Its record shape is defined by [ADR-16-template-is-metadata-lens-consequences](0016-template-is-metadata-lens-consequences.md).

## Decision

### The lens

#### Given

The baseline covered where Decision Records live, as a single-file log or file-per-decision, and said nothing about what one record looks like.
An audit could pass a repo whose ADRs were undated one-line bullets, and init produced an ADR surface with no shape to fill.
The Maintainer had converged on a record format in the `concise-decisions` skill, developed over four layout iterations.

#### We prefer

Carrying a copy of that format as the skill's own template, usable in either layout, over prose describing a record shape.
The copy lives at `resources/adr_template.md`, with no pointer to where the format came from.

#### Because

A template can be copied into a repo, diffed and vetoed; a paragraph saying "ADRs should have a status" cannot.
Skills are self-contained, so the copy is the skill's own and drifts from its origin on purpose.
Format is a Dialect line like any other, at the third rung of the librarian's authority ladder.
The skill uses the template structurally only: a record missing a Status, a decision statement or reasoning is a finding, and weak reasoning is not.

#### Unless

A repo declares or consistently uses another record format, which wins as its Dialect, and an accepted record is never rewritten to match.

## Consequences

### Pros

- Init writes a `TEMPLATE.md` beside the ADR surface and records the format as a Dialect line.
- Reformatting an existing log is an opt-in APPLY operation that keeps every id and anchor.

### Cons

- The copy drifts from its origin and is maintained on its own.
