---
type: Architecture Decision
title: "Generated record prose puts one sentence on each line"
description: "The okf-yaml generator splits record fields to one sentence per line"
tags: [adr]
status: accepted
accepted_on: 2026-10-17
provenance: "Maintainer instruction, 2026-10-17; carried from the librarian when Decision Records became their own skill (ADR-25-decision-records-are-their-own-skill); reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/scripts/okf_render.py
  - skills/adr/scripts/templates/record.md.j2
---

# ADR-23: Generated record prose puts one sentence on each line

## Relates to

- Extends [ADR-16-template-is-metadata-lens-consequences](0016-template-is-metadata-lens-consequences.md).

## Decision

### The lens

#### Given

Prose gates that require one sentence per line now also report a line that holds several sentences.
A record field of two sentences rendered onto one line, so every bundle with such a field failed its own repo's docs gate.
The output is a Generated File, so the fix belongs in the template, never in the Markdown, and never by rewording accepted records.

#### We prefer

A `one_sentence_per_line` filter in `okf_render.py` over editing generated Markdown or rewording records.
`record.md.j2` applies it to the four lens fields and to every pros and cons item.
A list item's later sentences continue on lines indented two spaces, so they stay inside the item.
A sentence break follows the prose gate's own rule: a terminal, then a space, then a capital or an opening delimiter, with code spans masked.

#### Because

When generated output fails a gate, fix the generator at its source and prove the fix on the golden fixture.
Matching the gate's rule exactly means the generator and the gate never disagree about a sentence.

#### Unless

The prose gate changes its sentence rule, and the filter follows it.

## Consequences

### Pros

- A single-sentence field renders byte-identical, so the golden example is unchanged.

### Cons

- An abbreviation followed by a capital, such as "Dr. Smith", splits as the prose gate would split it.
