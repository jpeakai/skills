---
type: Architecture Decision
schemaVersion: 2
title: "The prose gate is an external package, not a bundled script"
description: "The prose gate runs from a pinned published package"
tags: [gooddocs]
status: accepted
accepted_on: 2026-09
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-19: The prose gate is an external package, not a bundled script

## Relates to

- Supersedes the delivery clause of [ADR-17](0017-plain-text-file-is-an-index.md).

## Decision

### The lens

#### Given

`scripts/prose_gates.ts` was copied into every skill location and meta repo that needed it, so each copy drifted on its own.
The gate now publishes as [`@jpeakai/prose-gates`](https://www.npmjs.com/package/@jpeakai/prose-gates), and its `--fix` grew past sentence reflow to every fix it can prove safe.

#### We prefer

Running `bunx @jpeakai/prose-gates@<pinned>` in audit step 1b, over a script bundled in this skill's `scripts/`.
PG rules are added upstream rather than here.

#### Because

A deterministic gate with more than one consumer lives in one published package.
A skill pins a version of it and never vendors the source.

#### Unless

The gate has only one consumer.

## Consequences

### Pros

- The skill carries no lockfile or test suite of its own.

### Cons

- Step 1b needs registry access to npmjs.org on first run (Tier A).
- ADR-18's "new variant becomes a PG rule" means a change in the package repo plus a pin bump here.
