---
type: Architecture Decision
schemaVersion: 2
title: the scripts are TypeScript, run directly by Node and Bun with no install step
description: Scripts use only Node's standard library at runtime
tags: [tooling]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/*.ts
  - skills/design-profiles/scripts/Makefile
---

# DT-020: the scripts are TypeScript, run directly by Node and Bun with no install step

## Relates to

- [DT-018](DT-018-mermaid-v12-minimum.md) (Mermaid v12 also requires Node 22.12 or later).

## Decision

### The lens

#### Given

Skills run on end users' machines, where nothing is installed.
Node 22.18 and later strip TypeScript types natively, and Bun runs TypeScript as is.

#### We prefer

Scripts written in TypeScript, using only Node's standard library at runtime, run as `node scripts/<name>.ts` or with Bun.
Only `init --preset` imports a package (the shadcn adapter, DT-006).
Type checking, tests and linting are development dependencies.
Over JavaScript with JSDoc types, Python, or a build step.

#### Because

Types are checked where the code is written, and no compile step or install sits between a user and the scripts.

#### Unless

An end user's Node is older than 22.18; then Bun, or a newer Node, is required.

## Consequences

### Pros

- One typed language from curation to tests.

### Cons

- Only erasable TypeScript syntax is allowed (no enums or namespaces), as Node's type stripping requires.
