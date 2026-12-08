# ADR-0046 — Each re-ask escalates: plainer, harsher, more reviewed

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114, maintainer's addendum) |
| **Relates to** | extends ADR-0032 and ADR-0044: re-asks cost more each pass |
| **Enforced in** | `SKILL.md` § Replies that are not answers · `resources/fresh-reviewer.md` § Re-asks escalate |

> **Lens** — Every further pass at the same problem is a failed framing, so each costs more: a shorter lead, a
> harsher self-review and twice the review rounds of the pass before.

## Problem

### Symptom

Each re-ask got the same single review, and each came back denser than the last.

### Pain point

The maintainer asked for a penalty that grows exponentially with each pass: plainer speech, harsher self-review,
and review rounds of 1, 2, 4, 8, each asking what the framing is missing.

## Decision

### The lens

- **Given** — a question about the same problem reaching the user again
- **We prefer** — escalating clarity and review per pass, over the same review effort each time
- **Because** — a re-ask is the strongest sign of hyperfixation, and the next pass must land
- **Unless** — never; unconditional

### In practice

- Pass n needs at least 2^(n-1) fresh review rounds.
- Each pass's lead is shorter than the last, with fewer record IDs and caveats.
- From pass 2, each reviewer also names what the framing is missing; the zoom-out check runs first.
- From pass 3, the drafter cuts every sentence the decision survives without and names what changed in shape.

## Consequences

### Pros

- The cost of a failing framing falls on the agent, not the user.

### Cons

- Review rounds grow fast; the re-ask limit (ADR-0044) bounds how many passes reach the user without a stop.
