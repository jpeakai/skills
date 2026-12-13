---
type: Architecture Decision
schemaVersion: 2
title: "Fail-loud is a cross-cutting invariant, stated once"
description: "Conventions that apply to every pattern live once in SKILL.md"
tags: [cli]
status: accepted
accepted_on:
enforced_in:
  - skills/cli/SKILL.md
---

# ADR-0004: Fail-loud is a cross-cutting invariant, stated once

## Decision

### The lens

#### Given

Every source tool shares the same discipline: no silent degradation, fail-loud root discovery and a loud missing dependency.
It echoes the repo's escalators-not-stairs rule.
Repeating it in six resources would bloat them and drift.

#### We prefer

Stating the conventions once in `SKILL.md` and having resources reference them, over repeating them in each resource.

#### Because

A convention that applies to *every* pattern belongs in the always-loaded router, stated once: not re-derived in each leaf.

#### Unless

The convention applies to some patterns and not others.

## Consequences

### Pros

- Resources stay focused on their mechanism.
- The contract is DRY.

### Cons

- A resource read without `SKILL.md` does not show the full contract.
