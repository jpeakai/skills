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
Four iterations of candidate layouts were needed before the shape was right:

- removing a per-ADR `Compliance` section
- moving metadata into a table
- splitting Consequences into Pros and Cons
- giving `Problem` and `Decision` their own sub-headings

#### We prefer

Sub-headings that index every part, over prose signposted with bold run-in labels.

Every part of a document that a reader returns to needs a name.
Prefer a heading over a bold run-in, and a named field over a paragraph, whenever the part will be read out of order.

- The file shape is fixed by [TEMPLATE.md](TEMPLATE.md), in this order:
  - title, metadata table and Lens blockquote
  - `Problem`, with `Symptom` and `Pain point`
  - `Decision`, with `The lens` and `In practice`
  - `Consequences`, with `Pros` and `Cons`
- Metadata is a `| Field | Value |` table, not a bullet list or a front-matter block.
- The Lens is a blockquote directly under the metadata, above the argument that produced it.
- There is **no per-ADR `Compliance` section**.
  The audit anchor is the single `Enforced in` metadata row, and the index in [README.md](README.md) collects those rows into one compliance map.
- Prose folds at ≤120 characters; metadata table rows, which cannot fold, stay under 140.

#### Because

Headings index the hierarchy of information, so a reader can enter at the part they need instead of reading from the top.

#### Unless

Never; this one is unconditional for this log.
A section too small to deserve a heading is a section that should be a field in the metadata table instead.

## Consequences

### Pros

- An ADR can be entered at any section without reading the ones above it.
- Dropping the `Compliance` section cut roughly a third of every file, which was the wordiness that made the log unpleasant to read.
- The shape is uniform enough across the log to be parsed, not only read.

### Cons

- More heading levels for a short decision than a plain narrative would need.
- `Enforced in` names surfaces without their conditions, so an audit reads the ADR *and* the surface rather than the ADR alone.
