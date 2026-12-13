---
type: Architecture Decision
schemaVersion: 2
title: "A single-file log keeps superseded records in a sibling file"
description: "Superseded sections move from ADRs.md to ADRs-superseded.md, the equal of superseded/"
tags: [adr]
status: accepted
accepted_on: 2026-12-14
enforced_in:
  - skills/adr/scripts/adr_validate.py
  - skills/adr/SKILL.md
  - skills/adr/resources/adr_template.md
---

# ADR-37: A single-file log keeps superseded records in a sibling file

## Relates to

- Extends [ADR-33-supersession-is-whole-and-collected](0033-supersession-is-whole-and-collected.md) to the single-file layout.

## Decision

### The lens

#### Given

A file-per-decision surface separates current records from superseded ones with its `superseded/` folder.
A single-file log has no folder, so a superseded section beside current ones is read with them.

#### We prefer

An equal partition in every layout over a rule for one layout only:

- A superseded section moves from `<log>.md` to a sibling `<log>-superseded.md`, such as `ADRs-superseded.md`, and keeps its id.
- `<log>.md` holds only current records, and the sibling file only superseded ones.
- The sibling file belongs to the same surface: its records count for ids, relations and immutability.
- ADR Compaction purges the sibling file as it purges `superseded/`.

#### Because

An Agent can then read one file or one folder and have only current decisions, whichever layout the repo chose.
Each layout maps to the other, so migrating between them loses nothing.

#### Unless

A log's host file cannot have a sibling, for example where a tool reads every Markdown file in that folder as content.

## Consequences

### Pros

- ADR Validate checks placement the same way in both layouts.
- A consumer skips superseded records by path, without reading each Status.

### Cons

- A repo with superseded sections in its single-file log must move them before ADR Validate passes.
