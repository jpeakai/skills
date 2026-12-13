---
type: Architecture Decision
schemaVersion: 2
title: The five-question check is the acceptance rubric
description: Grade a question cold from the answer surface, not against how it reads with full context in mind
tags: [review]
status: accepted
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0007: The five-question check is the acceptance rubric

## Relates to

- [ADR-0008](0008-check-decision-records-before-asking.md) gives teeth to check 3.
- [ADR-0013](superseded/0013-free-text-on-the-chosen-option-is-the-contract.md) gives teeth to check 4.
- [ADR-0019](0019-ranking-is-shown-not-only-performed.md) gives teeth to check 2.

## Decision

### The lens

#### Given

A question that has been composed and is about to be sent.

The user graded every rehearsal with the same five questions, and those five explained every verdict (pass and fail) across two harnesses and five shapes.

Without a fixed rubric, question quality is the author's judgement.
The author is the one person who cannot judge it: they have the context the reader lacks.
A question that reads well to its writer is the default failure.

#### We prefer

Grading it cold against five fixed checks, over the author's sense that it reads well.

Grade a question cold, from the answer surface, with the five checks.
Never grade it against how it reads with the full context already in mind.

- The five checks, in the user's own wording: informed decision?
  why this, why now?
  why do prior decisions not answer it, and were records checked?
  can I attach my reasoning?
  can I give a TBD answer?
- All five must be yes.
  A "no" means the question is fixed, not sent.
- The same five are the rubric for evals and for any future rehearsal sign-off.

#### Because

The author holds context the user does not, so only a cold reading from the answer surface predicts whether the user can act on it.

#### Unless

Never; this one is unconditional.
The rubric also grades proposed template changes and evals, not only live questions.

## Consequences

### Pros

- Question quality is testable rather than felt.
- Every later ADR can point at the check it strengthens, which keeps the log coherent.

### Cons

- A composed question can fail the rubric late, after the work of composing it is already done.
