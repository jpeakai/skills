---
type: Architecture Decision
title: "every ADR layout carries the lens, and every ADR surface the skill creates carries its template"
description: "every ADR layout carries the lens, and every ADR surface the skill creates carries its template"
tags: [adr]
status: "accepted, extends ADR-16 and makes ADR-8's \"init writes a TEMPLATE.md\" operative"
accepted_on: 2026-10-05
provenance: "2026-10-05, user instruction; carried verbatim from the librarian skill by librarian ADR-24"
---

# ADR-17: every ADR layout carries the lens, and every ADR surface the skill creates carries its template

- **Status:** Accepted (2026-10-05, user instruction); extends ADR-16 and makes ADR-8's "init writes a TEMPLATE.md" operative.

## Context

ADR-16 fixed one record's shape, but the single-file layout was only described as "the same with headings demoted".
That left each agent to derive it by hand.
The evals also showed init never created an ADR surface.
So ADR-8's TEMPLATE.md was never written, and the first real record had no shape to copy.

## Decision

`adr_template.md` carries one complete block per layout, both with Given / We prefer / Because / Unless:
- file-per-decision (H1 title, H4 lens headings)
- single-file log section (H2 title, H5 lens headings)

Init creates a missing ADR surface in the declared layout.
Any ADR-surface stub (init or apply) carries its layout's block: `adrs/TEMPLATE.md`, or a closing `## Template` section in `ADRs.md`.

## Consequences

Init now writes five core documents, not four; the init eval asserts the template's lens headings.

## Lens

A shape that has to be derived is a shape that drifts: ship every variant the skill can produce as its own copyable block.
