---
type: Architecture Decision
schemaVersion: 2
title: Lenses in conflict are raised to be resolved
description: Two lenses pointing opposite ways mean the value system is in tension; flag it and queue resolving it
tags: [lens]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/fresh-reviewer.md
---

# ADR-0036: Lenses in conflict are raised to be resolved

## Relates to

- Extends [ADR-0021](0021-ask-only-what-records-and-precedents-leave-open.md) (a conflict between records is the question) and [ADR-0031](0031-installed-principles-are-the-portable-value-system.md) (records outrank principles).

## Decision

### The lens

#### Given

A value system assembled from records, principles and feedback written at different times.

ADR-0031 let a repository record outrank a principle and named the conflict, but left the tension in place.
Two principles, or two records, that disagree had no rule at all.

The maintainer, on whether principles conflict:

```text
This is a good check to include whilst doing due dilligence and worth raising, when decisions conflict.
This shows a lack of alignment or coherence.
This is another issue that should be resolved so the value system is not in tension.
```

#### We prefer

Raising every conflict between applicable lenses and queueing its resolution, over silently applying a precedence rule.

Two applicable lenses pointing opposite ways mean the value system is in tension.
Name the conflict in the question and queue resolving it as its own decision, so the tension does not persist.

- The coherence check runs while narrowing, over every applicable lens.
- For the current question a specific record still outranks a principle; two records or two principles have no default winner.
- The question's `Tension:` line names each conflict; resolving it is queued and usually outranks the question.
- The fresh-context reviewer checks that no cited lenses conflict without being named.

#### Because

A conflict shows the value system is incoherent, and resolving it once settles every later question of its kind.

#### Unless

The two lenses only appear to conflict because one's `Given` no longer holds; that is ADR-0037's case.

## Consequences

### Pros

- Incoherence in the value system surfaces as soon as a question exposes it.

### Cons

- A question can be preceded by a decision about the value system itself.
