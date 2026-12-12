---
type: Architecture Decision
schemaVersion: 2
title: A rejection changes the question's shape; a second one stops the loop
description: Diagnose first or split after one rejection; after two, ask only what is unclear
tags: [re-asking]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0044: A rejection changes the question's shape; a second one stops the loop

## Relates to

- Extends [ADR-0028](0028-a-rejected-question-is-never-re-asked.md): bounds how many times a rejected problem is re-asked.

## Decision

### The lens

#### Given

A user who has rejected a question about a problem.

One decision went through three full re-asks: two rejections and a request to show it rendered.
Each kept the same core and re-polished it.
The request to show it was read as "render it" when the signal was "I can't follow this".

Each round cost a full briefing, three reviews and a rendered companion, and the user still could not tell what was being asked.
Re-polishing treated a rejection as a request for polish.

#### We prefer

A different shape on the next pass and a stop after the second rejection, over re-polishing the same core until the user accepts it.

After one rejection, change the question's shape: diagnose first, or split.
After a second rejection on the same problem, stop and ask only what is unclear.

- The pass after a rejection diagnoses first with a fault triage, or splits the question.
- Re-polishing the same core is not a new shape.
- A second rejection on the same problem stops the loop; ask, in one plain sentence, what is unclear.

#### Because

A repeated rejection says the framing failed, and only the user can say which part they cannot follow.

#### Unless

The user names the one unclear part; that is `explain`, which revises only that part.

## Consequences

### Pros

- A failing framing costs at most two passes before the user steers it.

### Cons

- The stop question spends a turn without progress on the decision itself.
