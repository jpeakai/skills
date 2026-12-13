---
type: Architecture Decision
title: "THE WHY is captured in-context as a decision lens; why-gaps are flag-only"
description: "Record reasons beside the code; an agent flags a missing one but never invents it"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/slop_smells.md
---

# ADR-12: THE WHY is captured in-context as a decision lens; why-gaps are flag-only

## Context

Code and docs capture *what* and *how* but rarely *why a thing exists*.
The maintainer curates ADRs precisely to **accumulate the project's values**, which become the decision lens for future work.
The richest WHY is often the language used while prompting, which should be preserved "like a letter to a future reader."

## Decision

WHY is a first-class authoring obligation (a cross-cutting rule
+ a write-mode step): a short WHY beside the code in critical places, bigger reasons as ADRs.
  Audit emits `category: why-gap` for critical places missing it, but why-gaps are **flag-only** and safe-autofix **never fabricates rationale.**

## Consequences

The decision lens travels with the context; the skill can detect a missing WHY but will not invent one.

## Lens

When something is non-obvious, record *why* it is so (not just what) next to it.
Treat the maintainer's prompting prose as primary source for that WHY.
A machine may flag a missing WHY; only a human may supply it.
