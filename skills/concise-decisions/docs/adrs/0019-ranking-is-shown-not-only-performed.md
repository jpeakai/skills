---
type: Architecture Decision
schemaVersion: 2
title: The ranking is shown, not only performed
description: Claiming a question is the most important one is not evidence. Name what it outranks
tags: [briefing]
status: accepted
accepted_on: 2026-08-24
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0019: The ranking is shown, not only performed

## Relates to

- Makes check 2 of [ADR-0007](0007-five-question-check-is-the-acceptance-rubric.md) verifiable, as [ADR-0008](0008-check-decision-records-before-asking.md) does for check 3.

## Decision

### The lens

#### Given

A question selected from a queue of open ambiguities by a private ranking.

Step 2 of the loop ranked the open ambiguities by cross-cutting impact, and then the question said only that this one mattered.
The ranking happened privately and left no trace in the output.

The user's check is "why is it **the next most impactful question** worthy of my attention?", and nothing in the question let them answer it.
They had to take the ranking on trust, which means an agent that ranked badly and an agent that ranked well produced indistinguishable questions.

#### We prefer

Naming the queue and why this item outranks it, over asserting that this question matters.

Claiming a question is the most important one is not evidence.
Name the questions it outranks and why, and the claim becomes checkable by the person paying for it.

- The `Why decide this now` table carries a **`Why this one first`** row naming the other open questions still queued.
  The row says why this answer resolves or narrows more of them than any of those would.
- The same table carries an **`Outside this decision`** row, so the user can see what is *not* being decided and stop reading for it.
- Check 2 asks both halves: why this question, and why now.

#### Because

The user is the one spending the attention, so the ranking is theirs to check, and a wrong ranking is otherwise invisible.

#### Unless

Never; this one is unconditional.
When the queue holds one item, the row says so, which is itself the answer to "why this one".

## Consequences

### Pros

- A bad ranking becomes visible to the user instead of silently costing them a turn.
- The user can redirect to a queued question they consider more urgent, using `other`.

### Cons

- Every question exposes the whole queue, which makes the remaining work look larger than the one question implies.
