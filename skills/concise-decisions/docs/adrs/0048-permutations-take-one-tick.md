---
type: Architecture Decision
schemaVersion: 2
title: Composing options stay permutations, and a question takes one tick
description: A tick list may carry one exclusive pick; it never offers the atomic options to combine
tags: [shapes]
status: accepted
accepted_on: 2026-12-14
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/shapes/subset-as-permutations.md
  - skills/concise-decisions/resources/harnesses/claude-code.md
  - hooks/tool_coach.py
---

# ADR-0048: Composing options stay permutations, and a question takes one tick

## Relates to

- Supersedes [ADR-0005](superseded/0005-no-multi-select-composing-options-become-permutations.md): the permutations rule is restated here, and its ban on `multiSelect` is replaced.
- Makes room for [ADR-0047](0047-pick-and-reason-arrive-together.md), whose answer surface needs the flag.

## Decision

### The lens

#### Given

Either of two cases:

- A decision whose options can legitimately be chosen together.
- A picker whose tick list is the only way to keep a pick and its reasoning.

A checklist of atomic options captures *which* were chosen but not *why per option*.
Rehearsal also showed that offering blends alone loses the identity of the atoms: the user could not tell what a combination was made of.

ADR-0005 therefore banned `multiSelect` without exception.
In Claude Code 2.1.346 that flag is what lets one ticked option and its typed reasoning arrive together.
The harm came from ticking several options under one reason, not from the flag itself.

#### We prefer

Two or three named combinations, of which the user ticks one, over a checklist of the atomic options.

- The atomic options are listed in a table **before** the combinations.
- At most two or three combinations are offered; `other` covers the rest.
- Every option is a complete answer on its own, so one tick is the whole pick.
- `multiSelect` is set only to carry the typed reasoning, and the question says "Tick ONE".
- Two ticks are an ambiguous answer: ask which one was meant, and never record both.

#### Because

One pick carries one reason that covers the whole combination, and the atomic table keeps the members visible inside the blends.

#### Unless

A surface can collect a separate reason for each ticked option.

## Consequences

### Pros

- The user's reasoning survives, because it attaches to one pick.
- The atoms stay legible instead of disappearing into blend names.

### Cons

- The tool cannot enforce one tick, so an ambiguous answer costs a follow-up.
- Only a few of the possible subsets can be offered, so `other` carries more weight in this shape.
