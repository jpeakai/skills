---
type: Architecture Decision
schemaVersion: 2
title: Due diligence audits the Value System
description: Every record search flags ProposedNotAccepted records and Tension; a Gap is raised only for the ambiguity at hand
tags: [records]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0038: Due diligence audits the Value System

## Relates to

- Extends [ADR-0008](0008-check-decision-records-before-asking.md) (search before asking), [ADR-0036](0036-lenses-in-conflict-are-raised-to-be-resolved.md) (Tension) and [ADR-0031](0031-installed-principles-are-the-portable-value-system.md) (principles).

## Decision

### The lens

#### Given

A Value System of records and principles, some Proposed and some in Tension.

The record search read every record the same way, whatever its Status.
A Proposed record that no human had accepted could filter options or justify a pragmatic default.
Nothing told the user it was waiting on them.

The maintainer's ADR compliance theory:

```text
When `concise-decisions` is performing `Due Dilligence`, it is an event to audit the `Value System`.
The above two events should identify and flag: `Tension`, `ProposedNotAccepted` ADRs.
It does not make sense to proactively find all `Gaps` as we would flag everything in the universe that is undecided.
So a `Gap` is only raised in the context of a `Specific Ambiguity`.
```

#### We prefer

Flagging ProposedNotAccepted records and Tension at every search, over reading every record as an equal lens.

Every search of the records is an audit of the Value System.
Flag ProposedNotAccepted records and Tension when found, never treat a Proposed record as a lens, and raise a Gap only for the ambiguity at hand.

- A Proposed record settles nothing, filters nothing and does not count toward the pragmatic default.
- Each ProposedNotAccepted record is named with its path and the coaching reminder, verbatim.
- Tension is flagged per ADR-0036.
- Gaps are named only in a question's `Gap:` line, against that question's ambiguity.

#### Because

Only a human's explicit acceptance makes a decision part of the Value System.
Each search is the cheapest moment to notice one that is waiting.

#### Unless

Never; unconditional.

## Consequences

### Pros

- Unaccepted decisions surface every time they would have mattered.

### Cons

- A repository with many Proposed records gets the same reminder on every search until they are accepted.
