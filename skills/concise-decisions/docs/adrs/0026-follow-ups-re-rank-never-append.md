---
type: Architecture Decision
schemaVersion: 2
title: A follow-up question re-ranks the options; it never appends to them
description: A follow-up narrows the decision; a new candidate enters only by replacing a weaker one
tags: [re-asking]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0026: A follow-up question re-ranks the options; it never appends to them

## Relates to

- Extends [ADR-0003](0003-tbd-route-family-defer-is-partial-decision.md): `explain` already revises rather than appends; this covers questions asked in passing.

## Decision

### The lens

#### Given

A pending decision and a user follow-up that is not itself an answer.

The user asked follow-up questions about a pending decision.
The agent listed five more candidate options instead of ranking and filtering the ones it had.

The maintainer: "don't keep giving me more options... that defeats the point of /jpai-essentials:concise-decisions".
Each appended option grows the set the user must weigh, which is the opposite of what the skill exists to do.

#### We prefer

Answering the follow-up and re-ranking the existing options, over appending the candidates it surfaces.

A follow-up about a pending decision narrows it.
Answer the follow-up, then re-rank the same options; a new candidate enters only by replacing a weaker one.

- Answer the follow-up directly, then present the same option set, re-ranked if the answer changed the ranking.
- A newly found candidate replaces the weakest option only when it beats it; the set never grows past three.

#### Because

The user asked to understand the options better, not to have more of them.

#### Unless

The follow-up shows every option is wrong; then the question is rebuilt from narrowing, not extended.

## Consequences

### Pros

- The decision converges with each exchange instead of widening.

### Cons

- A good late candidate costs the removal of an existing option, which the agent must justify.
