---
type: Architecture Decision
title: "an accepted record's argument is everything supersession may not touch"
description: "an accepted record's argument is everything supersession may not touch"
tags: [adr]
status: "accepted"
accepted_on: 2026-10-24
provenance: "2026-10-24, issue #27"
---

# ADR-27: an accepted record's argument is everything supersession may not touch

- **Status:** Accepted (2026-10-24, issue #27).

## Context

Immutability has to allow exactly the edits the template permits: a Status row moving to superseded, a Relates to row gaining the successor, and a partial-supersession marker on a clause.
Anything else changed after acceptance is a rewrite.
Run against a real corpus, the first version flagged the removal of `in_practice`, a key the schema itself dropped (ADR-16), as an edit.

## Decision

For markdown, the argument is every line except those naming status, relates to or superseded, with partial-supersession markers stripped first, whitespace collapsed.
For okf-yaml, it is the title, the four lens fields and the consequences.
The baseline is the record as of the first commit that showed it accepted; uncommitted edits count.

## Consequences

Rewording a lens field after acceptance is caught, and was caught on a real repo the first time the audit ran.
A reformat to the template during migration shows up too, and the maintainer accepts it as part of that migration.

## Lens

Define "unchanged" as the complement of the edits the doctrine allows, and test both sides: each allowed edit passes, and a one-word rewording fails.
