---
type: Architecture Decision
schemaVersion: 2
title: The TBD routes are named in the reply footer, not tabled in every question
description: A route the user rarely takes does not earn a section in every question
tags: [routes]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/tbd-routes.md
  - skills/concise-decisions/resources/harnesses/session-feed.md
  - skills/concise-decisions/resources/shapes/*.md
---

# ADR-0030: The TBD routes are named in the reply footer, not tabled in every question

## Relates to

- Sets where the routes of [ADR-0003](0003-tbd-route-family-defer-is-partial-decision.md) are named.
- Sets how the session feed of [ADR-0006](0006-text-feed-is-a-first-class-adapter.md) shows the routes.

## Decision

### The lens

#### Given

A reply footer and a picker option that already name every route, and a resource that defines each one.

Every question carried a "TBD: answer without deciding" table of six routes, each with a per-decision "what happens next" line.
It was a section that most answers will not use.

The maintainer, reviewing the template: the TBD route table "does not need to be in the question template".
The table lengthened every briefing for an answer the user rarely gives, while the footer's route line already lets the user give it.

#### We prefer

Naming the routes in the footer line only, over a per-question table of routes and next steps.

A route the user rarely takes does not earn a section in every question.
Name the routes in the footer line, and keep what each one does in the route resource.

- The template has no TBD section; the reply footer's route line names the routes.
- In a picker, the `Other:` option's preview card still lists each route with a one-line meaning (ADR-0029).
- What each route does stays single-sourced in `tbd-routes.md`; the agent acts on it when a route is chosen.
- Check 5 still holds: the footer and the `Other:` option are the way to answer without deciding.

#### Because

The user can answer with a route from the footer alone; the table repeats it at the cost of length.

#### Unless

Users start choosing routes without knowing what happens next; then a short per-route line returns.

## Consequences

### Pros

- Every briefing loses a six-row section the user rarely needs.

### Cons

- The per-decision specifics of a route (which experiment a `spike` would run) are no longer shown up front.
