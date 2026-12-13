---
type: Architecture Decision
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

## Context

The source material is a set of *patterns* spread across several working CLIs.
Shipping a `scripts/` harness would mean a Makefile, tests, and the eval kit for code that only exists to be copied-and-adapted anyway.
Any concrete script would also bake in one project's choices.

## Decision

Ship docs + copy-pasteable skeletons only; no `scripts/`.

## Consequences

No `make ci`; the gates are mdtoc + the two mermaid scripts on the README.
Lower maintenance, no code-rot.

## Lens

When a skill's value is *transferable judgment* rather than a runnable operation, make it a knowledge skill.
A half-tested helper script is worse than a precise skeleton the reader adapts with eyes open.
