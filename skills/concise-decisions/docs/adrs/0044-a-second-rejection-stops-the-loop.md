# ADR-0044 — A rejection changes the question's shape; a second one stops the loop

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114) |
| **Relates to** | extends ADR-0028: bounds how many times a rejected problem is re-asked |
| **Enforced in** | `SKILL.md` § Replies that are not answers · § Never |

> **Lens** — After one rejection, change the question's shape: diagnose first, or split. After a second rejection on
> the same problem, stop and ask only what is unclear.

## Problem

### Symptom

One decision went through three full re-asks: two rejections and a request to show it rendered. Each kept the same
core and re-polished it. The request to show it was read as "render it" when the signal was "I can't follow this".

### Pain point

Each round cost a full briefing, three reviews and a rendered companion, and the user still could not tell what was
being asked. Re-polishing treated a rejection as a request for polish.

## Decision

### The lens

- **Given** — a user who has rejected a question about a problem
- **We prefer** — a different shape on the next pass and a stop after the second rejection, over re-polishing the
  same core until the user accepts it
- **Because** — a repeated rejection says the framing failed, and only the user can say which part they cannot follow
- **Unless** — the user names the one unclear part; that is `explain`, which revises only that part

### In practice

- The pass after a rejection diagnoses first with a fault triage, or splits the question.
- Re-polishing the same core is not a new shape.
- A second rejection on the same problem stops the loop; ask, in one plain sentence, what is unclear.

## Consequences

### Pros

- A failing framing costs at most two passes before the user steers it.

### Cons

- The stop question spends a turn without progress on the decision itself.
