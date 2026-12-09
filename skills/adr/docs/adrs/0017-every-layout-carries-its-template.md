---
type: Architecture Decision
title: "Every ADR layout carries the lens, and every ADR surface the skill creates carries its template"
description: "One copyable template block per layout, written into every surface the skill creates"
tags: [adr]
status: accepted
accepted_on: 2026-10-05
provenance: "Maintainer instruction, 2026-10-05; carried from the librarian when Decision Records became their own skill (ADR-25-decision-records-are-their-own-skill); reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/resources/adr_template.md
  - skills/adr/SKILL.md
---

# ADR-17: Every ADR layout carries the lens, and every ADR surface the skill creates carries its template

## Relates to

- Extends [ADR-16-template-is-metadata-lens-consequences](0016-template-is-metadata-lens-consequences.md).

## Decision

### The lens

#### Given

ADR-16 fixed one record's shape, but the single-file layout was only described as "the same with headings demoted", which left each Agent to derive it.
Init never created an ADR surface, so the template that ADR-8 promised was never written, and the first real record had no shape to copy.

#### We prefer

One complete, copyable block per layout, and init creating a missing ADR surface with its template, over a described variant each Agent derives.
`adr_template.md` carries:

- a file-per-decision block (H1 title, H4 lens headings)
- a single-file log section block (H2 title, H5 lens headings)

Any ADR surface stub carries its layout's block: `adrs/TEMPLATE.md`, or a closing `## Template` section in `ADRs.md`.

#### Because

A shape that has to be derived is a shape that drifts.

#### Unless

The skill stops producing that layout.

## Consequences

### Pros

- Init writes five core documents, not four, and the first record in a new surface has a shape to copy.

### Cons

- Every change to the record shape lands in both layout blocks together.
