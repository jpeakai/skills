---
type: Architecture Decision
title: "Global-audience prose style is its own lazy resource; detection stays tooling-agnostic"
description: "Sentence-level style has its own file, which names targets rather than tools"
tags: [gooddocs]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/gooddocs/resources/prose_style.md
---

# ADR-15: Global-audience prose style is its own lazy resource; detection stays tooling-agnostic

## Context

Sentence-level discipline covers:

- Australian English
- no em-dash
- short coherent clauses
- ESL/translator readability
- inclusive language
- standardised domain language

It is a distinct concern from the structural lens taxonomy (`lenses.md`) and the pruning catalogue (`slop_smells.md`).
It governs how one sentence reads, not the page's shape or what to delete.
Folding it into either would blur two concerns.

## Decision

Add `resources/prose_style.md`, loaded lazily during write and restructure.
Write mode applies it in full.
Restructure applies only the meaning-preserving subset, because ADR-5 forbids reword during shape-only passes.
That subset is em-dash removal, spelling, an inclusive-term swap and a single non-claim-altering split.

ESL/translator readability is made an evaluable check (proxy metrics or a round-trip translation), not an adjective.
The resource states **what** to detect, never **which command** finds it; tooling is the running agent's choice.

## Consequences

SKILL.md write mode gained a step; restructure and cross-cutting rules gained a scoped pointer.

## Lens

Each kind of rule has one home:

- sentence-mechanics in `prose_style.md`
- page-shape in `structure.md`
- content-to-delete in `slop_smells.md`
- register in `voice.md`

When a rule is about how one sentence reads for the hardest reader (ESL, translator, skimmer), it belongs in prose_style.
When a rule needs enforcing, describe the target, not the tool.
Shared doctrine is copied into this skill, never referenced from anywhere outside its own folder.
