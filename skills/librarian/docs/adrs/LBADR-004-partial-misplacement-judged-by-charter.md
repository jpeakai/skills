---
type: Architecture Decision
schemaVersion: 2
title: "Partial misplacement is a first-class finding, judged against written charters"
description: "A misplaced section is a finding only against a written charter"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/resources/misplacement_smells.md
---

# LBADR-004: Partial misplacement is a first-class finding, judged against written charters

## Decision

### The lens

#### Given

The highest-value organisation failures are within-file.
A README absorbs contributor policy, decisions are buried in prose invisible to the ADR surface, and agent files warehouse conventions.
Whole-file checks (presence, naming, location) catch none of these.

#### We prefer

Building a charter table (one line per document: what belongs in it) *before* judging any section, over whole-file checks alone.
Partial smells P1-P6 are detected by asking which charter a section serves.
Every extract leaves a one-line link at the source.

#### Because

"This section feels wrong here" is taste unless anchored to something.
No placement verdict stands without a charter to cite.

#### Unless

A section serves two charters; then both candidates are reported as a question, not a move.
The user decides, and the ruling is recorded in `learned/` and never re-litigated.

## Consequences

### Pros

- Findings carry evidence a user can check (section heading + charter mismatch).

### Cons

- Audits require reading, not just globbing (subagent fan-out for large repos).
