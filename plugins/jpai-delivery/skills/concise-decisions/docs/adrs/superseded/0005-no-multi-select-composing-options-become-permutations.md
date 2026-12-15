---
type: Architecture Decision
schemaVersion: 2
title: Multi-select is never used; composing options become permutations
description: When a surface cannot carry per-option reasoning, change the question shape, not the requirement
tags: [shapes]
status: superseded by ADR-0048
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/shapes/subset-as-permutations.md
  - skills/concise-decisions/resources/harnesses/claude-code.md
---

# ADR-0005: Multi-select is never used; composing options become permutations

## Relates to

- A specific case of [ADR-0013](0013-free-text-on-the-chosen-option-is-the-contract.md): a surface that cannot carry reasoning is not used.
- Superseded by [ADR-0048](../0048-permutations-take-one-tick.md) (a tick list may carry one exclusive pick).

## Decision

### The lens

#### Given

A decision whose options can legitimately be chosen together.

Some decisions are genuinely "pick any of these that apply", which invites a checkbox list.

A checkbox list captures *which* options were chosen but not *why per option*.
The user wanted to pick a subset and give their reasoning for each part of it.
Rehearsal also showed that offering blends alone loses the identity of the atoms: the user could not tell what a combination was made of.

#### We prefer

Two or three named combinations offered as exclusive options, preceded by a table of the atomic options, over a checkbox list.

When an answer surface cannot carry per-option reasoning, change the *question shape*, not the requirement.

- The atomic options are listed in a table **before** the combinations.
- At most two or three combinations are offered; `other` covers the rest.
- Structured pickers are always called single-select.

#### Because

An exclusive choice carries one free-text annotation that covers the whole combination, and the atomic table keeps the members visible inside the blends.

#### Unless

Never; this one is unconditional.
`multiSelect` is not used even where a harness offers it.

## Consequences

### Pros

- The user's reasoning survives, because it attaches to one selected option.
- The atoms stay legible instead of disappearing into blend names.

### Cons

- Only a few of the possible subsets can be offered, so `other` carries more weight in this shape.
