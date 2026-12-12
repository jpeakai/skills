---
type: Architecture Decision
schemaVersion: 2
title: Records in this log follow the repository's root template
description: One record shape across every log, with the problem in Given and the practice in We prefer
tags: [records]
status: proposed
accepted_on:
enforced_in:
  - skills/concise-decisions/docs/adrs/TEMPLATE.md
---

# ADR-0047: Records in this log follow the repository's root template

## Relates to

- Supersedes [ADR-0010](0010-headings-index-the-hierarchy-of-information.md) (the log's own file shape) once a human accepts this record.
- Extends [ADR-0011](0011-lens-grammar-given-prefer-because-unless.md): the four clauses become headings.

## Decision

### The lens

#### Given

ADR-0010 fixed a file shape for this log alone: a metadata table, a Lens blockquote, a `Problem` section and an `In practice` list.
The repository later settled on one record shape for every log, and each skill log drifted from it on its own.
The adr skill's checks read that shared shape.

#### We prefer

The root template's shape for every record here, over a shape only this log uses:

- Metadata is Markdown Frontmatter, and `description` carries the short lens.
- `Given` opens with the context, then states what was observed and what it cost, in the user's own words.
- `We prefer` states the preference, then the clauses the runtime surfaces implement.
- Every part keeps its own heading, and there is still no per-record Compliance section.

#### Because

One shape lets one validator, one template and one reader serve every log.
Headings still index the hierarchy of information, which is what ADR-0010 set out to protect.

#### Unless

The repository stops sharing one record template across its logs.

## Consequences

### Pros

- A record can be written, checked and migrated the same way in any log.

### Cons

- The problem no longer has its own heading, so a reader finds it inside `Given`.
