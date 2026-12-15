---
type: Architecture Decision
schemaVersion: 2
title: "A knowledge skill, not a code tool"
description: "Ship docs and skeletons to copy, with no scripts"
tags: [cli]
status: accepted
accepted_on:
enforced_in:
  - skills/cli/SKILL.md
  - skills/cli/README.md
---

# ADR-0001: A knowledge skill, not a code tool

## Decision

### The lens

#### Given

The source material is a set of *patterns* spread across several working CLIs.
Shipping a `scripts/` harness would mean a Makefile, tests and the eval kit for code that only exists to be copied and adapted.
Any concrete script would also bake in one project's choices.

#### We prefer

Shipping docs and copy-pasteable skeletons only, over a `scripts/` harness.

#### Because

When a skill's value is *transferable judgment* rather than a runnable operation, it is a knowledge skill.
A half-tested helper script is worse than a precise skeleton the reader adapts with eyes open.

#### Unless

The skill's value is a runnable operation rather than transferable judgment.

## Consequences

### Pros

- Maintenance is lower, and there is no code to rot.

### Cons

- There is no `make ci`; the gates are mdtoc and the two mermaid scripts on the README.
