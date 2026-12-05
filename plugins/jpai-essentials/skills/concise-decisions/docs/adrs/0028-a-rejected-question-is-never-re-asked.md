# ADR-0028 — A rejected question is never re-asked

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a design-defaults decision session, 2026-12-06 (issue #62, recurrence comment) |
| **Relates to** | extends ADR-0003: a complaint in the `Other` channel is a rejection, not an `other` route |
| **Enforced in** | `SKILL.md` § After the answer · § Never |

> **Lens** — A complaint about a question rejects the question. Change what is being decided, never only its wording,
> before asking again.

## Problem

### Symptom

The user picked "Other" with a complaint about the question. The agent treated it as a request to rephrase and sent
the same decision again.

### Pain point

The maintainer: "You asked the same fucking question." Re-asking a rejected question tells the user their answer was
not heard, and spends another turn without a decision.

## Decision

### The lens

- **Given** — an answer that criticises the question rather than choosing or routing
- **We prefer** — retiring the question and re-scoping the decision, over rewording it and asking again
- **Because** — the complaint is about what was asked, so a new wording of the same decision gets the same answer
- **Unless** — the complaint names one unclear part only; that is the `explain` route, which revises that part

### In practice

- Read a complaint as a rejection: identify what made the decision wrong (scope, premise, options, missing evidence).
- Fix that cause through narrowing, research or splitting, and ask a different decision.
- Never send a question whose decision matches one the user rejected in this session.

## Consequences

### Pros

- The user's rejection changes what happens next.

### Cons

- The agent must diagnose the rejection, which can take a turn when the complaint is terse.
