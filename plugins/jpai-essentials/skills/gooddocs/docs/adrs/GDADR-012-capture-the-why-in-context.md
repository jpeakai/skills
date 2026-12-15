---
type: Architecture Decision
schemaVersion: 2
title: "THE WHY is captured in-context as a decision lens; why-gaps are flag-only"
description: "Record reasons beside the code; an agent flags a missing one but never invents it"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/slop_smells.md
---

# GDADR-012: THE WHY is captured in-context as a decision lens; why-gaps are flag-only

## Decision

### The lens

#### Given

Code and docs capture *what* and *how* but rarely *why a thing exists*.
The maintainer curates ADRs precisely to **accumulate the project's values**, which become the decision lens for future work.
The richest WHY is often the language used while prompting, which should be preserved "like a letter to a future reader."

#### We prefer

WHY as a first-class authoring obligation (a cross-cutting rule and a write-mode step), over recording only what and how.
Critical places get a short WHY beside the code, and bigger reasons become ADRs.
Audit emits `category: why-gap` for critical places missing it.
Why-gaps are **flag-only**, and safe-autofix **never fabricates rationale.**

#### Because

When something is non-obvious, *why* it is so belongs next to it, not just what it is.
The maintainer's prompting prose is the primary source for that WHY.
A machine may flag a missing WHY; only a human may supply it.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- The decision lens travels with the context.

### Cons

- The skill can detect a missing WHY but will not invent one.
