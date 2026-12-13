---
type: Architecture Decision
schemaVersion: 2
title: There is no cheap question form
description: A variant that removes a section is a defect. Shrink content, never structure
tags: [anatomy]
status: accepted
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/shapes/low-stakes.md
---

# ADR-0002: There is no cheap question form

## Relates to

- Constrains every shape file; [ADR-0004](0004-shapes-and-harnesses-are-separate-lazy-files.md) stops a shape delta reintroducing a lite form.

## Decision

### The lens

#### Given

A decision is low-stakes and highly reversible.

A low-stakes rehearsal compressed the briefing and labelled its options by pointer, such as `Take C` and `Veto -> A`.

The user had no prior information about what those labels referred to and could not orient.
What made the question cheap to *write* was exactly what made it impossible to *answer*.

#### We prefer

The full anatomy with previews shrunk to the value, over a compressed briefing.

If a proposed variant removes a section, it is not a variant; it is a defect.
Shrink content, never structure.

- Every question carries the full anatomy, however reversible the decision is.
- Previews shrink to the value itself (a path, a key name) for a rename-grade choice.
- The only genuinely cheaper path is the pragmatic default, and that is a statement in passing, not a question.

#### Because

What makes a question cheap to *write* is exactly what makes it impossible to *answer* cold.

#### Unless

Never; this one is unconditional.
Removing a section is a defect at any stakes level.

## Consequences

### Pros

- Low-stakes questions stay short but remain answerable cold.
- No skill can introduce a "lite" variant, so the anatomy cannot erode one shape file at a time.

### Cons

- Even a trivial decision costs a full briefing to ask, which raises the bar for asking at all.
