---
type: Architecture Decision
schemaVersion: 2
title: "An accepted record's argument is everything supersession may not touch"
description: "The audit compares every line except the status and relation rows"
tags: [adr]
status: accepted
accepted_on: 2026-10-24
enforced_in:
  - skills/adr/scripts/adr_validate.py
---

# ADR-27: An accepted record's argument is everything supersession may not touch

## Relates to

- Extended by [ADR-31-agents-guarded-maintainer-curates](0031-agents-guarded-maintainer-curates.md) (Proposed).

## Decision

### The lens

#### Given

Immutability has to allow exactly the edits supersession needs: the Status row moving to superseded, and the Relates to row gaining the successor.
Anything else changed after acceptance is a rewrite.
Run against a real corpus, the first version flagged the removal of `in_practice`, a key the schema itself dropped (ADR-16), as an edit.

#### We prefer

Defining an accepted record's argument as everything except those rows, over comparing whole files.
For Markdown, the argument is every line except those naming status, relates to or superseded, with whitespace collapsed.
The baseline is the record as of the first commit that showed it accepted, and uncommitted edits count.

#### Because

Defining "unchanged" as the complement of the edits the doctrine allows makes both sides testable: each allowed edit passes, and a one-word rewording fails.

#### Unless

The doctrine allows another edit, which joins the complement with one passing and one failing test.

## Consequences

### Pros

- Rewording a lens field after acceptance is caught, and was caught on a real repo the first time the audit ran.

### Cons

- A reformat to the template during migration shows up too, and the Maintainer confirms it as part of that migration.
