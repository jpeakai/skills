---
type: Architecture Decision
schemaVersion: 2
title: Declare standard documentation conventions
description: One declared documentation dialect and layout for the repository
tags: [documentation]
status: accepted
accepted_on: 2026-10-26
enforced_in:
  - docs/CONVENTIONS.md
  - AGENTS.md
generated: { by: human:maintainer, at: 2026-10-26T00:00:00Z }
---

# ADR-0003: Declare standard documentation conventions

## Relates to

- [ADR-0013](0013-markdown-root-decisions.md) (root decisions are Markdown files in docs/adrs/.)

## Decision

### The lens

#### Given

Repository guidance needs a declared layout while existing skill logs remain scoped.

#### We prefer

standard documentation conventions, declared in docs/CONVENTIONS.md, over an undeclared layout

#### Because

one declared layout tells contributors and agents where each document belongs

#### Unless

the maintainer requests another layout and an explicit migration preserves accepted decision arguments

## Consequences

### Pros

- Documentation placement is checked against one declared layout.
- The root index routes readers to existing scoped decisions.

### Cons

- The declared conventions need an update whenever the layout changes.
