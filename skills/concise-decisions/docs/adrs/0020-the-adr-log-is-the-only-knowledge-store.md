---
type: Architecture Decision
schemaVersion: 2
title: The ADR log is the only knowledge store; there is no adjudications ledger
description: One store, or none. Write the ruling where the rule lives, or do not write it
tags: [records]
status: accepted
accepted_on: 2026-08-25
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0020: The ADR log is the only knowledge store; there is no adjudications ledger

## Relates to

- Supersedes one clause each of [ADR-0018](0018-runtime-authority-is-skill-md-and-resources.md) (the carve-out) and [ADR-0008](0008-check-decision-records-before-asking.md) (backend 3).

## Decision

### The lens

#### Given

A skill whose decisions are already recorded as ADRs, each carrying the ruling that forced it.

`resources/learned/adjudications.md` held twenty-two `ADJ-NN` rows quoting the user's rulings.
Each one was already promoted into an ADR that restated the same ruling and cited its id.
The ledger was searched at runtime as decision-record backend 3: the single exception ADR-0018 carved out of its own rule.
The repo-level rule that had justified the file (a `resources/learned/` feedback space) was removed by the user as a misapplication of its intent.

Two records of the same rulings is one record too many, and the user's position was that the second was never wanted.
The rulings "were ALWAYS meant to be in an ADR or not at all".
Fragmentation costs more than duplication.
A reader does not know which copy is current, and a promotion has two places to go stale.

The carve-out also taught that "the skill learns from this" could mean appending to a file rather than changing the surface a run actually loads.
Appending changes nothing about the next run.

#### We prefer

The ADR log as the sole store, with the user's own words written into the ADR's `Given`.
Over any companion ledger, learning file, or evidence appendix that the ADRs point into.

One store, or none.
A second place to write down what the skill has learned always looks cheaper than amending the first.
It is, and that is why it fragments.
Write the ruling where the rule lives, or do not write it.

- `resources/learned/` does not exist and is not recreated.
  No runtime file, and no file under `resources/` at all, accumulates rulings.
- A user override during a run goes straight to a new ADR in the same turn, quoting the user in `Given`.
  The surface named in `Enforced in` changes with it.
  There is no staging area between the ruling and the ADR.
- Decision-record backend 3, set by [ADR-0008](0008-check-decision-records-before-asking.md), loses its third clause.
  It is the user's prior feedback this session and persisted memory, and nothing of this skill's own.
  ADR-0008's rule that the search runs before ranking is untouched.
- `SKILL.md` and `resources/` are the only runtime authority, now with no exception.

#### Because

A second store duplicates what the first already holds, and the pointer between them is the thing that rots.
Evidence that must be chased into another file is not evidence, it is an indirection.

#### Unless

Never; this one is unconditional.
Evidence too raw or too bulky for an ADR is evidence that has not been decided on yet.
It belongs in the session transcript until it is.

## Consequences

### Pros

- One place to read, one place to amend, and no pointer between them to go stale.
- A ruling costs a real surface change, which is the only kind of change a later run can feel.

### Cons

- Recording an override is heavier: an ADR plus a surface edit, where an append used to do.
- Rulings not yet worth an ADR are held only in the session transcript, and a session that ends loses them.
