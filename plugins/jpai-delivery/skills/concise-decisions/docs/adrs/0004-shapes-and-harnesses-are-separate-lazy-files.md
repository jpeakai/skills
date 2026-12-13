---
type: Architecture Decision
schemaVersion: 2
title: Shapes and harnesses are separate lazy files
description: Every-shape rules live in `SKILL.md` or the template; one-harness rules live in its adapter. Delete restatements
tags: [anatomy]
status: accepted
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/shapes/*.md
  - skills/concise-decisions/resources/harnesses/*.md
---

# ADR-0004: Shapes and harnesses are separate lazy files

## Relates to

- Bound by [ADR-0002](0002-no-cheap-question-form.md): a shape delta may not remove a section.

## Decision

### The lens

#### Given

Question shape and harness binding vary independently of each other.

Five question shapes and three harness bindings all wanted space in one operating manual, against a 500-line file cap.

Shape and harness vary independently.
So a combined manual makes every session read rules for four shapes it is not using and two harnesses it is not in.
Worse, base rules restated per shape drift out of agreement, and the drift is invisible until a question is graded.

#### We prefer

One file per shape and one per harness, loaded on demand, over a single manual covering the matrix.

A rule that applies to every shape belongs in `SKILL.md` or the template; a rule that applies to one harness belongs in its adapter.
A restatement is deleted, not tolerated.

- `resources/shapes/<shape>.md`: one loaded per question, chosen by the recognition signals in step 4.1.
- `resources/harnesses/<harness>.md`: one loaded per session, chosen by the environment markers in step 4.2.
- A shape file holds its anatomy deltas, one generic worked example, and its own checks, never a base rule.
- An adapter binds section 9 only; it may not drop sections, shrink previews, or rename routes.
- Adding either is one new file plus one routing row.

#### Because

A session needs exactly one of each, and duplicated base rules drift apart silently.

#### Unless

Never; this one is unconditional.
A rule that genuinely spans shapes moves up into `SKILL.md` or the template rather than being copied down.

## Consequences

### Pros

- A session loads only what it needs, and the cap stays comfortable.
- Extending the skill is additive rather than a rewrite of the manual.

### Cons

- A reader wanting the whole picture opens several files.
- The routing tables are a surface that must stay in step with the directory.
