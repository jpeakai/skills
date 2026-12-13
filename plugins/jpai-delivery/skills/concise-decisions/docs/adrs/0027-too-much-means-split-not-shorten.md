---
type: Architecture Decision
schemaVersion: 2
title: "\"Too much at once\" means split the decision, not shorten the briefing"
description: Focus is scope, never compression
tags: [re-asking]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0027: "Too much at once" means split the decision, not shorten the briefing

## Relates to

- Clarifies [ADR-0002](0002-no-cheap-question-form.md) and [ADR-0012](0012-one-decision-per-turn.md): focus is scope, never compression.

## Decision

### The lens

#### Given

Feedback that a question asks too much at once.

The first question bundled one placement choice, four items, a list of rules that acceptance would freeze, and a full template.
After "too much at once", the agent cut the words but kept the same compound decision.

The maintainer: "you're asking too much all at once.
one focused question at a time."
The shortened repeat drew "You asked the same fucking question."
The no-cheap-question rule pushed toward length, when the defect was scope.

#### We prefer

Splitting it into atomic decisions and asking the one whose answer cascades furthest, over the same decision with a compressed briefing.

When the user says a question asks too much, the decision is compound.
Split it into atomic decisions and ask the one with the widest cascade; never send the same decision again in fewer words.

- Treat "too much" as a scope defect: list the atomic decisions inside the question and re-rank them.
- Ask one, with the full anatomy (ADR-0002 still holds for the atomic question).

#### Because

Focus is one atomic choice about the subject; a shorter compound question is still compound.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- The user gets a question small enough to answer, rather than the same question in fewer words.

### Cons

- A split turns one question into several turns, each with its own briefing.
