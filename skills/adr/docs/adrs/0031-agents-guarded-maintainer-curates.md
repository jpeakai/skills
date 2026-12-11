---
type: Architecture Decision
schemaVersion: 1
title: "Immutability binds Agents, and the Maintainer curates the decision set"
description: "An Agent never rewrites an accepted record unasked; the Maintainer may amend, merge or remove records"
tags: [adr]
status: proposed
accepted_on:
provenance: "issue #113 and the review of PR #111, 2026-12-09; awaiting the Maintainer's acceptance"
enforced_in:
  - AGENTS.md
  - skills/adr/SKILL.md
  - skills/adr/resources/adr_template.md
---

# ADR-31: Immutability binds Agents, and the Maintainer curates the decision set

## Relates to

- Extends [ADR-27-define-an-accepted-argument](0027-define-an-accepted-argument.md).

## Decision

### The lens

#### Given

Immutability exists to stop an Agent eroding a Requirement by rewriting a decision on its own initiative.
It was never meant to stop the Maintainer keeping the decision set concise.
A first attempt at this change wrote its own Decision Record as Accepted, and marked earlier records superseded by it.
It copied a pattern in the log over the stated rule.

#### We prefer

An Agent guard plus Maintainer curation over immutability for everyone:

- An Agent never rewrites an accepted argument on its own initiative; it proposes a later Decision Record that supersedes it.
- The Maintainer may amend, merge or remove Decision Records, and an Agent applies such a change only on the Maintainer's explicit instruction and approval.
- An Agent writes every new Decision Record as Proposed, and a Proposed record supersedes nothing.
- A stated rule always wins over a pattern in existing records.

#### Because

A request to make a change is not approval of a record's wording.
Curation by the Maintainer keeps the set small enough that what is written is what is true.

#### Unless

The Maintainer delegates acceptance to a named reviewer, who then accepts in their place.

## Consequences

### Pros

- The Maintainer can merge or remove mistaken records without disabling the audit.
- An Agent cannot self-approve a decision, however its request was phrased.

### Cons

- Every Agent-written record waits for a human, so a decision is not in force until someone reads it.
