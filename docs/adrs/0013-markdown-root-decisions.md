---
type: Architecture Decision
title: Author root decisions as Markdown files in docs/adrs
description: Root decisions are file-per-decision Markdown under docs/, with no YAML sources or renderer
tags: [documentation]
status: accepted
accepted_on: 2026-12-07
provenance: Maintainer request on 2026-12-07 to migrate the root adrs/ bundle to docs/adrs/ and rewrite it from okf-yaml to file-per-decision, dropping the .yml sources and keeping the generated Markdown.
enforced_in:
  - docs/adrs/
  - docs/adrs/TEMPLATE.md
  - docs/CONVENTIONS.md
  - Makefile
  - AGENTS.md
---

# ADR-0013: Author root decisions as Markdown files in docs/adrs

## Relates to

- Supersedes the okf-yaml clause of [ADR-0003](0003-structured-root-decisions.md) (its standard documentation conventions still stand.)

## Decision

### The lens

#### Given

Root decisions were YAML records rendered into Markdown by a renderer, schema and templates kept in adrs/.
The rest of the documentation lives under docs/, and every scoped decision log is already file-per-decision Markdown.

#### We prefer

file-per-decision Markdown records in docs/adrs/, edited directly and indexed by docs/adrs/README.md, over YAML sources rendered into Markdown by a bundled generator

#### Because

one Markdown layout across root and scoped logs leaves nothing to render or keep fresh, and the generated Markdown already carries every accepted argument.

#### Unless

an observable consumer, such as a script, gate or derived view, comes to need machine-readable decision records.

## Consequences

### Pros

- The repository no longer maintains a renderer, record schema or templates for its own decisions.
- Root and scoped decision logs share one layout and one audit.

### Cons

- The index and the relations between records are hand-maintained, so the audit is their only guard.
- The generated relationship graph and its viewer are gone.
