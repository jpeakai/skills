---
type: Architecture Decision
schemaVersion: 2
title: A revision never grows the lead
description: Findings add detail to an appendix, never length to the lead; one that cannot fit splits the question
tags: [review]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/fresh-reviewer.md
---

# ADR-0043: A revision never grows the lead

## Relates to

- Extends [ADR-0025](0025-adversarial-pass-before-sending.md) and [ADR-0032](0032-a-fresh-context-reviewer-grades-the-draft.md): a counterweight to findings that only add.

## Decision

### The lens

#### Given

A review loop whose findings mostly ask for additions.

Every adversarial finding asked for more: more records, caveats, names and options.
Each of three rounds grew longer and less clear.

The review loop rewarded completeness and nothing pushed towards a plainer statement.
Rigour went up while the user's ability to follow the question went down.

#### We prefer

Holding the lead's length fixed and moving added detail to an appendix, over folding every finding into the question body.

Review findings may add detail, never length to the lead.
Detail goes in an appendix; a finding that cannot be met without growing the lead means the question must be split.

- A revision keeps the lead the same length or shorter.
- Detail a finding asks for goes into `Appendix: detail from review`.
- A finding that cannot be met without growing the lead splits the question.

#### Because

The lead is what the user decides from, and detail the decision survives without belongs elsewhere.

#### Unless

Never; unconditional.

## Consequences

### Pros

- Review improves rigour without costing clarity.

### Cons

- Detail in the appendix is easier to skip, so a decisive fact must be promoted into the lead in place of another.
