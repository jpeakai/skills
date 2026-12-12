---
type: Architecture Decision
schemaVersion: 2
title: The escape hatch is a route family, and `defer` is a partial decision
description: A new "I can't answer yet" joins the route table with a what-happens-next and a decision status, never as a fourth ordinary option
tags: [routes]
status: accepted, superseded in part by ADR-0030
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/tbd-routes.md
  - skills/concise-decisions/resources/harnesses/*.md
---

# ADR-0003: The escape hatch is a route family, and `defer` is a partial decision

## Relates to

- Extended by [ADR-0009](0009-defer-logs-the-whole-question-as-a-ticket.md), which makes `defer` write a whole ticket; partially superseded by [ADR-0030](0030-routes-are-named-in-the-footer-not-tabled-per-question.md).

## Decision

### The lens

#### Given

A question the user cannot answer as posed.

Questions offered three options and an "other".
The user was cornered: none of the three was right.
"Other" meant describing a different approach, which was not what they wanted to say either.

The true answer was "not yet", and there was no way to give it without declining the tool call.
Declining reads as the user exiting rather than answering.
Answering a question and making a decision are different acts, and only one of them had a surface.

#### We prefer

One option that routes to a named family, over a single free-text "other".

A new kind of "I can't answer yet" joins the route table with a *what happens next* and a *decision status*.
It never joins as a fourth ordinary option.

- The routes are the family below:
  - `explain`
  - `show`
  - `spike`
  - `defer`/`handoff`
  - `other`
  - `task`
- Every route carries a *what happens next* and a *decision status*; only `defer` is even partly a decision.
- `defer` records a scope seam, because choosing to defer is itself a decision about scope.
- The visible label is the word `TBD` or "Not a decision yet", never a bare letter.
- Planning skills that adopt this loop define what each route does to their own documents.

#### Because

"I need this explained", "show me", "measure it", and "not now" are different answers with different consequences.
Flattening them into "other" loses which one was meant.

#### Unless

Never; this one is unconditional.
A harness that cannot present the routes on an option routes to the session feed, where they render as a table (ADR-0006).
*(Table clause superseded by [ADR-0030](0030-routes-are-named-in-the-footer-not-tabled-per-question.md).)*.

## Consequences

### Pros

- The user can answer without deciding, and without aborting.
- Each non-decision answer has a defined next step rather than an improvised one.

### Cons

- Every question carries a route table, which is a section that most answers will not use.
