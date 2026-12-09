---
type: Architecture Decision
title: "The ADR template is metadata, the decision lens, and consequences"
description: "A record holds metadata, the Given, We prefer, Because and Unless lens, and consequences"
tags: [adr]
status: accepted
accepted_on: 2026-10-05
provenance: "Maintainer instruction, 2026-10-05; carried from the librarian when Decision Records became their own skill (ADR-25-decision-records-are-their-own-skill); reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/resources/adr_template.md
  - skills/adr/resources/okf_yaml/record.schema.json
  - skills/adr/scripts/templates/record.md.j2
---

# ADR-16: The ADR template is metadata, the decision lens, and consequences

## Relates to

- Defines the record shape that [ADR-8-skill-carries-its-record-template](0008-skill-carries-its-record-template.md) ships.
- Extended by [ADR-17-every-layout-carries-its-template](0017-every-layout-carries-its-template.md) and [ADR-23-one-sentence-per-line](0023-one-sentence-per-line.md).

## Decision

### The lens

#### Given

The template carried a summary `Lens` blockquote, a Problem section (Symptom and Pain point) and an `In practice` list.
The Maintainer ruled all three invented: Given, We prefer, Because and Unless is the decision lens, Problem restates Given, and In practice is Noise.
The template also mandated an em-dash and an interpunct while its own filling rule banned both.

#### We prefer

A template of metadata, `## Decision` with Given, We prefer, Because and Unless headings, then `## Consequences`, in plain punctuation, over extra summary and problem fields.
The okf-yaml schema drops three keys, and `record.md.j2` renders the lens as headings:

- `lens`
- `problem`
- `decision.in_practice`

#### Because

A template field must earn its place by carrying information no other field carries.
A field that restates another, or that an Agent added because a template had a slot for it, is removed.

#### Unless

A proposed field carries information no existing field holds.

## Consequences

### Pros

- Each record states its decision once, through one lens.

### Cons

- Existing okf-yaml records carrying the removed keys fail validation (`additionalProperties: false`); migrating them is deleting three keys, never rewording.
