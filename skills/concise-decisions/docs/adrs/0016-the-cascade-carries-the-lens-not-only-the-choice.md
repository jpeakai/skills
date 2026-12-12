---
type: Architecture Decision
schemaVersion: 2
title: The cascade carries the lens, not only the choice
description: An answer resolves its own question; the reasoning resolves questions nobody has asked yet
tags: [cascade, lens]
status: accepted
accepted_on: 2026-08-24
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/harnesses/*.md
---

# ADR-0016: The cascade carries the lens, not only the choice

## Relates to

- [ADR-0012](0012-one-decision-per-turn.md) makes room for the cascade; [ADR-0011](0011-lens-grammar-given-prefer-because-unless.md) fixes the grammar the lens is written in.

## Decision

### The lens

#### Given

An answer that carries both a choice and the user's reasoning.

After an answer, the choice was applied to the question that had been asked and to obviously-related items.
The reasoning was recorded and then left there.

The user's framing is that the agent should "extract your reasoning and apply it to all open questions before asking the next question".
A choice settles one item.
A lens (*we value X over Y*) settles every open item where X and Y compete.
That includes items that look unrelated to the question that produced it.
Leaving the lens unapplied means asking questions whose answer was already given, which is the same failure ADR-0008 prevents from the record side.

#### We prefer

Cascading the choice *and* the reasoning-as-lens across the whole queue, over cascading the choice alone.

An answer resolves the question it was asked about; the reasoning behind it resolves questions nobody has asked yet.
Cascading only the choice throws away most of what was just bought.

- The choice is applied to every related ambiguity from the inventory; the lens is applied to any ambiguity it settles, related or not.
- The turn states which other ambiguities cascaded resolved, and whether each was resolved by the choice or by the lens alone.
- **Missing why:** if the reply names an option but no reasoning, do not ask again.
  Infer the lens from the briefing: the pros the user accepted and the cons they tolerated.
  State it in one line: "recording the why as: *X over Y because Z*, correct me if that is wrong".
  Mark the record `<!-- LENS: unconfirmed -->` until confirmed.
  A statement in passing, never a second question.
- The decision and its reasoning are both recorded where decisions live for this work.

#### Because

The lens generalises beyond the question that produced it, and applying it is free where asking is not.

#### Unless

Never; this one is unconditional.
When the reply carries no reasoning, the lens is inferred rather than skipped.

## Consequences

### Pros

- The queue shrinks faster than it is asked, because one lens can settle several items.
- Recorded lenses become the material ADR-0008's search finds on the next run.

### Cons

- An inferred lens can be wrong, and it is recorded before the user has confirmed it.
