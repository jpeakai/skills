# ADR-0026 — A follow-up question re-ranks the options; it never appends to them

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a colour-defaults decision session, 2026-12-03 (issue #62) |
| **Relates to** | extends ADR-0003: `explain` already revises rather than appends; this covers questions asked in passing |
| **Enforced in** | `SKILL.md` § After the answer · § Never |

> **Lens** — A follow-up about a pending decision narrows it. Answer the follow-up, then re-rank the same options;
> a new candidate enters only by replacing a weaker one.

## Problem

### Symptom

When the user asked follow-up questions about a pending decision, the agent listed five more candidate options
instead of ranking and filtering the ones it had.

### Pain point

The maintainer: "don't keep giving me more options... that defeats the point of /jpai-essentials:concise-decisions".
Each appended option grows the set the user must weigh, which is the opposite of what the skill exists to do.

## Decision

### The lens

- **Given** — a pending decision and a user follow-up that is not itself an answer
- **We prefer** — answering the follow-up and re-ranking the existing options, over appending the candidates
  it surfaces
- **Because** — the user asked to understand the options better, not to have more of them
- **Unless** — the follow-up shows every option is wrong; then the question is rebuilt from narrowing, not extended

### In practice

- Answer the follow-up directly, then present the same option set, re-ranked if the answer changed the ranking.
- A newly found candidate replaces the weakest option only when it beats it; the set never grows past three.

## Consequences

### Pros

- The decision converges with each exchange instead of widening.

### Cons

- A good late candidate costs the removal of an existing option, which the agent must justify.
