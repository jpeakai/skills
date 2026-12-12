---
type: Architecture Decision
schemaVersion: 2
title: Headings index the hierarchy of information in an ADR
description: Every part a reader returns to needs a name. Prefer a heading over a bold run-in when the part is read out of order
tags: [records]
status: accepted
accepted_on: 2026-08-24
enforced_in:
  - skills/concise-decisions/docs/adrs/TEMPLATE.md
---

# ADR-0010: Headings index the hierarchy of information in an ADR

## Relates to

- [ADR-0011](0011-lens-grammar-given-prefer-because-unless.md) fills the `Decision` section this template defines.

## Decision

### The lens

#### Given

An ADR whose Lens and enforcement anchors are consulted far more often than its argument.

The first nine ADRs were a flat list of five bullets:

- `Status`
- `Context`, holding a ten-line paragraph
- `Decision`
- `Consequences`
- `Lens`

The Lens, which is the only part reused on a later visit, sat last.

The files were unreadable out of order and too wordy to skim.
A shape of this log's own then drifted from the template the repository's other logs share.

#### We prefer

Sub-headings that index every part, over prose signposted with bold run-in labels.

Every part of a document that a reader returns to needs a name.
Prefer a heading over a bold run-in, and a named field over a paragraph, whenever the part will be read out of order.

- The file shape is fixed by [TEMPLATE.md](TEMPLATE.md), which follows the repository's root template, in this order:
  - Markdown Frontmatter, then the title
  - `Relates to`, when there is a relation
  - `Decision`, with one heading for each of the four lens clauses (ADR-0011)
  - `Consequences`, with `Pros` and `Cons`
- Metadata is Markdown Frontmatter, not a table or a bullet list.
- The short lens is the `description` field, above the argument that produced it.
- `Given` opens with the context, then states what was observed and what it cost.
- `We prefer` states the preference, then the clauses the runtime surfaces implement.
- There is **no per-ADR `Compliance` section**.
  The audit anchor is the `enforced_in` field, and [README.md](README.md) collects those surfaces into one compliance map.
- Prose runs one sentence per line.

#### Because

Headings index the hierarchy of information, so a reader can enter at the part they need instead of reading from the top.

#### Unless

Never; this one is unconditional for this log.
A section too small to deserve a heading is a section that should be a Markdown Frontmatter field instead.

## Consequences

### Pros

- An ADR can be entered at any section without reading the ones above it.
- Dropping the `Compliance` section cut roughly a third of every file, which was the wordiness that made the log unpleasant to read.
- The shape is uniform across every log in the repository, so one validator can parse them all.

### Cons

- More heading levels for a short decision than a plain narrative would need.
- `enforced_in` names surfaces without their conditions, so an audit reads the ADR *and* the surface rather than the ADR alone.
