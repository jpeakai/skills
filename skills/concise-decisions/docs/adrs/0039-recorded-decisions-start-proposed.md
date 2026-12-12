---
type: Architecture Decision
schemaVersion: 2
title: Recorded decisions start Proposed
description: The agent writes the record; only the human who carries the liability accepts it
tags: [records]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0039: Recorded decisions start Proposed

## Relates to

- Extends [ADR-0034](0034-the-user-owns-the-decision.md) (the user owns the decision); replaces the unconfirmed-lens marker in `SKILL.md`.

## Decision

### The lens

#### Given

An agent that drafts records and a human who is liable for them.

After an answer, the skill wrote the decision record itself and marked only inferred lenses as unconfirmed.
A record the user never read could still become a lens for later runs.

The maintainer's ADR compliance theory:

```text
`ADRs` must get explicitly `Accepted` by a `Human`
`ProposedNotAccepted` is a form of non-compliance and a stronger way of building the system to force the human-in-the-loop accountability.
```

The coaching reminder:

```text
AI can not be held liable for the acceptance of these decisions.
Please read and explicitly Approve or amend the Decision.
```

#### We prefer

Recording every decision as Proposed and asking the human to read and accept it, over the agent marking its own records Accepted.

The agent writes the record of a decision; only the human who carries the liability accepts it.
Every record the skill writes starts Proposed.

- The record is written with Status Proposed, and the user gets its path and the coaching reminder.
- The agent never sets a record to Accepted.
- The answer still counts as the user's feedback for this session's cascade.
- The Proposed status replaces the `<!-- LENS: unconfirmed -->` marker.

#### Because

Acceptance is the human's act of accountability, and a record the human never read cannot carry it.

#### Unless

Never; unconditional.

## Consequences

### Pros

- Every lens in the Value System has been read and accepted by a human.

### Cons

- Each decision costs the user a second, deliberate act: reading and accepting the record.
