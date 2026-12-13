---
type: Architecture Decision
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

## Context

`scripts/prose_gates.ts` was copied into every skill location and meta repo that needed it, so each copy drifted on its own.
The gate now publishes as [`@jpeakai/prose-gates`](https://www.npmjs.com/package/@jpeakai/prose-gates), and its `--fix` grew past sentence reflow to every fix it can prove safe.

## Decision

Remove `scripts/` from this skill.
Audit step 1b runs `bunx @jpeakai/prose-gates@<pinned>`, and PG rules are added upstream rather than here.

## Consequences

Step 1b needs registry access to npmjs.org on first run (Tier A).
The skill carries no lockfile or test suite of its own.
ADR-18's "new variant becomes a PG rule" now means a change in the package repo plus a pin bump here.

## Lens

A deterministic gate with more than one consumer lives in one published package.
A skill pins a version of it and never vendors the source.
