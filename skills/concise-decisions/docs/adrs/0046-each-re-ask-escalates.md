---
type: Architecture Decision
schemaVersion: 2
title: "Each re-ask escalates: plainer, harsher, more reviewed"
description: Each pass at the same problem gets a shorter lead and twice the review rounds of the pass before
tags: [re-asking]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/fresh-reviewer.md
---

# ADR-0046: Each re-ask escalates: plainer, harsher, more reviewed

## Relates to

- Extends [ADR-0032](0032-a-fresh-context-reviewer-grades-the-draft.md) and [ADR-0044](0044-a-second-rejection-stops-the-loop.md): re-asks cost more each pass.

## Decision

### The lens

#### Given

A question about the same problem reaching the user again.

Each re-ask got the same single review, and each came back denser than the last.

The maintainer asked for a penalty that grows exponentially with each pass.
It is plainer speech, harsher self-review, and review rounds of 1, 2, 4, 8, each asking what the framing is missing.

#### We prefer

Escalating clarity and review per pass, over the same review effort each time.

Every further pass at the same problem is a failed framing, so each costs more.
The cost is a shorter lead, a harsher self-review and twice the review rounds of the pass before.

- Pass n needs at least 2^(n-1) fresh review rounds.
- Each pass's lead is shorter than the last, with fewer record IDs and caveats.
- From pass 2, each reviewer also names what the framing is missing; the zoom-out check runs first.
- From pass 3, the drafter cuts every sentence the decision survives without and names what changed in shape.

#### Because

A re-ask is the strongest sign of hyperfixation, and the next pass must land.

#### Unless

Never; unconditional.

## Consequences

### Pros

- The cost of a failing framing falls on the agent, not the user.

### Cons

- Review rounds grow fast; the re-ask limit (ADR-0044) bounds how many passes reach the user without a stop.
