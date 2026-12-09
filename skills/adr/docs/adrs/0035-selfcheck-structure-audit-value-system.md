---
type: Architecture Decision
title: "Selfcheck checks structure, and audit applies the compliance theory to the Value System"
description: "The structural checks are named selfcheck; audit runs selfcheck, then flags NotAccepted, Tension and a supplied Gap"
tags: [adr]
status: proposed
accepted_on:
provenance: "Issue #104, brought into PR #135 by the Maintainer's review, 2026-12-09; awaiting the Maintainer's acceptance"
enforced_in:
  - skills/adr/SKILL.md
  - skills/adr/scripts/adr_selfcheck.py
  - skills/adr/resources/adr_compliance_theory.md
---

# ADR-35: Selfcheck checks structure, and audit applies the compliance theory to the Value System

## Relates to

- Renames the structural checks that [ADR-32-selfcheck-severity-for-human-review](0032-selfcheck-severity-for-human-review.md) grades.

## Decision

### The lens

#### Given

The skill's audit checked only the decision log's structure, from each record's shape to the index's coverage.
Calling that an audit overstated what it proves.
The compliance theory defines what an audit of the Value System flags, but nothing applied it end to end.
The `concise-decisions` skill already audits the Value System during due diligence.

#### We prefer

Two modes over one, each named for what it proves:

- `selfcheck` runs `adr_selfcheck.py`, computes the structural checks and gates CI.
- `audit` runs selfcheck first, and stops on any error.
  It then reads the Value System: the current Accepted records together with every `principle-*` skill.
- Audit flags each NotAccepted record, and quotes the coaching reminder verbatim.
- Finder subagents argue adversarially for Tension between pairs, and a fresh verifier tries to reconcile each pair through its Given and Unless clauses.
- Audit raises a Gap only against an ambiguity the caller supplies.
- Audit reports findings and never fixes them; a Tension resolves through a new record that supersedes one or both records whole.

#### Because

A name should claim no more than its check proves.
Structure is settled by a script before any Agent spends a reading on it.
An adversarial finder paired with a fresh verifier keeps Tension findings to pairs that survive a reconciliation attempt.
Hunting every Gap would flag everything undecided, so a Gap needs a specific ambiguity.

#### Unless

The Maintainer wants the Value System pass inside CI, which a billed, varying subagent reading cannot gate.

## Consequences

### Pros

- CI keeps a deterministic gate under an honest name.
- The adr skill and `concise-decisions` flag the same NotAccepted and Tension findings.

### Cons

- Audit costs subagent readings on every run, and its Tension findings can differ between runs.
- Callers of the old structural `audit` must switch to `selfcheck`.
