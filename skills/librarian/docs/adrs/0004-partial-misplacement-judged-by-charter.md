---
type: Architecture Decision
title: "Partial misplacement is a first-class finding, judged against written charters"
description: "A misplaced section is a finding only against a written charter"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/resources/misplacement_smells.md
---

# ADR-4: Partial misplacement is a first-class finding, judged against written charters

## Context

The highest-value organisation failures are within-file: a README absorbing contributor policy, decisions buried in prose invisible to the ADR surface, agent files warehousing conventions.
Whole-file checks (presence, naming, location) catch none of these; and "this section feels wrong here" is taste unless anchored to something.

## Decision

The audit builds a charter table (one line per document: what belongs in it) *before* judging any section.
Partial smells P1-P6 are detected by asking which charter a section serves.
Sections serving two charters are reported with both candidates: uncertain is a question, not a move.
Every extract leaves a one-line link at the source.

## Consequences

Audits require reading, not just globbing (subagent fan-out for large repos); findings carry evidence a user can check (section heading + charter mismatch).

## Lens

No placement verdict without a charter to cite.
If a section's correct home is genuinely ambiguous, the ladder says the user decides: record the ruling in `learned/` and never re-litigate it.
