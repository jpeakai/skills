---
type: Architecture Decision
schemaVersion: 2
title: A lens in a new context is flagged for review
description: A lens holds while its Given describes the situation and its Unless has not triggered; otherwise flag it
tags: [lens]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/fresh-reviewer.md
---

# ADR-0037: A lens in a new context is flagged for review

## Relates to

- Gives [ADR-0011](0011-lens-grammar-given-prefer-because-unless.md)'s `Given` and `Unless` clauses a runtime check.

## Decision

### The lens

#### Given

Lenses that record their context in `Given` and their regulating condition in `Unless`.

Lenses were applied whenever they matched a question's subject.
Nothing compared the context a lens was written in with the context it was being applied to.
So a decision could outlive the conditions that justified it.

The maintainer, on when a lens should expire:

```text
When doing due dilligence and also when doing a coherence check, this is exactly why the Given and Unless clauses exist,
it should be flagged if an Unless clause has been triggered because the previous decision is now being evaluated in a new Context.
```

Their decision theory names the context that shifts a decisional balance: scale, time, resources and the zeitgeist.
It calls `Unless` the regulating condition that tells a future reader when a decision should have been reviewed.

#### We prefer

Checking both clauses against the current context before a lens filters anything, over applying a lens because its subject matches.

A lens holds while its `Given` describes the situation and its `Unless` has not triggered.
When the context has moved, flag the lens for the user's review instead of applying it.

- While narrowing, compare each applicable lens's `Given` and `Unless` with the context now.
- A lens in a new context settles nothing and filters nothing until reviewed; the `Tension:` line names it and what changed.
- The fresh-context reviewer checks the clauses of every cited lens.

#### Because

"how we have always done things" fails when the context has moved, and the clauses exist so a later run can tell.

#### Unless

Never; unconditional.

## Consequences

### Pros

- Decisions are reviewed when their conditions change, not when someone happens to notice.

### Cons

- Judging whether a `Given` still holds needs evidence of the current context, which costs research.
