---
type: Architecture Decision
schemaVersion: 2
title: "Zoom out before framing: purposes decide before local rules"
description: If the components' purposes answer it, act; a gate that conflicts with the goal is a bug, not a decision
tags: [framing]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0045: Zoom out before framing: purposes decide before local rules

## Relates to

- Extends [ADR-0021](0021-ask-only-what-records-and-precedents-leave-open.md): a question the components' purposes answer is not asked.

## Decision

### The lens

#### Given

A question that appears to set local rules, records or checks against each other.

After the plain triage, the maintainer showed the existing value system already answered the question.
Defaults must comply, the skill applies them, and a post-check resting on a legacy rule must follow.
The agent spent three rounds on record mechanics and never asked what the system's purpose implied.

The question never needed asking.
Hyperfixation on local rules turned a bug in a legacy check into three rounds of the user's attention.

#### We prefer

Restating each component's purpose and letting those purposes decide, over arbitrating between the local rules.

Before asking, restate what each component is for.
If those purposes answer the question, act.
A conflict between a gate and the system's goal is a bug in the gate, not a decision for the user.

- Before composing, and first on every re-ask: restate each component's purpose from the project's goals.
- If the purposes answer it, act and state the answer in one line.
- Treat a conflict between a gate and the goal as a bug in the gate.
- Read the question as the user, cold; "why is this even a question?" fails it.

#### Because

Rules serve purposes, and a rule that conflicts with its system's goal is wrong, often legacy.

#### Unless

The purposes themselves conflict; that conflict is the question.

## Consequences

### Pros

- Questions that the system's purpose answers are resolved without the user.

### Cons

- The agent must know each component's purpose; where it is unrecorded, that gap is worth asking about instead.
