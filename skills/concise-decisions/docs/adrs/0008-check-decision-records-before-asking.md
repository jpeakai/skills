---
type: Architecture Decision
schemaVersion: 2
title: Decision records are searched before any question is ranked
description: The first cost of a question is a search, not a sentence. No `Checked:` line means you are not ready to ask
tags: [records]
status: accepted, superseded in part by ADR-0020
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0008: Decision records are searched before any question is ranked

## Relates to

- Gives teeth to [ADR-0007](0007-five-question-check-is-the-acceptance-rubric.md) check 3.
- Superseded in part by [ADR-0020](0020-the-adr-log-is-the-only-knowledge-store.md) (backend 3).

## Decision

### The lens

#### Given

An inventory of open ambiguities, and record surfaces that may already answer some of them.

`Already settled` was filled from whatever the agent happened to remember, and nothing in the loop forced it to state *what it had checked*.

The user could not verify check 3 without redoing the search.
A question whose answer was already recorded spends attention re-making a decision that was already made.

#### We prefer

Paying a search before ranking, over ranking from what the agent remembers.

The first cost of a question is a search, not a sentence.
If you cannot write the `Checked:` line, you are not ready to ask.

- Records are a **role** with four backends, in order:
  1. The ADR surface and CLAUDE.md lenses.
  2. The plan's decisions and markers.
  3. Memory and this skill's adjudications.
  4. Tool-reachable knowledge bases.
  Backend 3 is superseded in part by [ADR-0020](0020-the-adr-log-is-the-only-knowledge-store.md).
  The skill keeps no adjudications of its own, so backend 3 reads as the user's prior feedback this session and persisted memory.
  The rule that the search runs before ranking is untouched.
- A recorded **decision** settles the item outright: apply it, cite the record, drop it from the queue.
- A recorded **lens** does not settle it; it feeds the pragmatic-default test in step 3.
- `Already settled` opens with `Checked: …`, naming the records that were searched.

#### Because

Attention spent re-making a recorded decision is the most expensive failure this skill can produce.

#### Unless

Never; this one is unconditional.
When no record surface exists and no tool reaches one, the search still runs and `Checked:` reports that nothing bears on it.

## Consequences

### Pros

- Questions become fewer and later.
- Check 3 is verifiable from the question itself rather than trusted.
- "Nothing recorded bears on this" becomes a valid and required finding rather than silence.

### Cons

- Every question pays a search before its first sentence is written.
- The never-table grows a row that a reviewer has to police.
