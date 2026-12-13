---
type: Architecture Decision
schemaVersion: 2
title: A rejected question is never re-asked
description: Change what is being decided, never only its wording
tags: [re-asking]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0028: A rejected question is never re-asked

## Relates to

- Extends [ADR-0003](0003-tbd-route-family-defer-is-partial-decision.md): a complaint in the `Other` channel is a rejection, not an `other` route.

## Decision

### The lens

#### Given

An answer that criticises the question rather than choosing or routing.

The user picked "Other" with a complaint about the question.
The agent treated it as a request to rephrase and sent the same decision again.

The maintainer: "You asked the same fucking question."
Re-asking a rejected question tells the user their answer was not heard, and spends another turn without a decision.

#### We prefer

Retiring the question and re-scoping the decision, over rewording it and asking again.

A complaint about a question rejects the question.
Change what is being decided, never only its wording, before asking again.

- Read a complaint as a rejection: identify what made the decision wrong (scope, premise, options, missing evidence).
- Fix that cause through narrowing, research or splitting, and ask a different decision.
- Never send a question whose decision matches one the user rejected in this session.

#### Because

The complaint is about what was asked, so a new wording of the same decision gets the same answer.

#### Unless

The complaint names one unclear part only; that is the `explain` route, which revises that part.

## Consequences

### Pros

- The user's rejection changes what happens next.

### Cons

- The agent must diagnose the rejection, which can take a turn when the complaint is terse.
