---
type: Architecture Decision
schemaVersion: 1
title: "ADR Validate checks structure, ADR Audit checks application, and ADR Coherence checks Tension"
description: "Three modes, each named for what it proves, and every finding named by a TitleCase code"
tags: [adr]
status: proposed
accepted_on:
provenance: "Issue #104, brought into PR #135 by the Maintainer's review, 2026-12-09; names and finding codes set by the Maintainer's review of PR #135, 2026-12-10; awaiting the Maintainer's acceptance"
enforced_in:
  - skills/adr/SKILL.md
  - skills/adr/scripts/adr_validate.py
  - skills/adr/resources/adr_compliance_theory.md
---

# ADR-35: ADR Validate checks structure, ADR Audit checks application, and ADR Coherence checks Tension

## Relates to

- Names the structural checks that [ADR-32-validate-severity-for-human-review](0032-validate-severity-for-human-review.md) grades.

## Decision

### The lens

#### Given

The skill's "audit" checked only the decision log's structure, from each record's shape to the index's coverage.
Calling that an "audit" overstated what it proves.
The compliance theory defines how the `Value System` stays `Coherent`, but nothing applied it end to end.
Nothing checked that a repo follows the records it has `Accepted`.

The `concise-decisions` skill already audits the `Value System` during `Due Diligence`.
Findings were named by a check and a severity word, so two findings of one check read alike.

#### We prefer

Three modes over one, each a Term of Art named for what it proves, run in this order:

- **ADR Validate** (`validate`) runs `adr_validate.py`, computes the structural checks and gates CI.
- **ADR Coherence** (`coherence`) runs ADR Validate first, and stops on any error.
  It then reads the `Value System`: the current `Accepted` records together with every `principle-*` skill.
  Finder subagents argue adversarially for `Tension` between pairs, and a fresh verifier tries to reconcile each pair through its Given and Unless clauses.

  Each record also faces one adversarial question.
  Does it record a design or architectural decision about how something is implemented now, or does it play historian?
  A historian record restates exposition, and it is a failure.

  ADR Coherence raises a Gap only against an ambiguity the caller supplies.
- **ADR Audit** (`audit`) runs ADR Coherence first, and stops on any error, `Tension` included.
  Records in `Tension` give the `Value System` no single state to audit against.
  It then launches one subagent per `Accepted` record to check the repo applies it, and a fresh verifier tries to clear each violation.
  A subagent that finds two records conflicting at a corner case the coherence pass missed reports that `Tension` too.
- ADR Audit and ADR Coherence flag each NotAccepted record, quote the coaching reminder verbatim, and report findings without fixing them.

Every finding is named by a TitleCase code, `{Severity}ADR{Check}{Condition}`, such as `ErrorADRTensionConflict`, over a check name beside a severity word.

#### Because

A name should claim no more than its check proves.
Structure is settled by a script before any Agent spends a reading on it.
An adversarial finder paired with a fresh verifier keeps findings to those that survive an attempt to clear them.
Hunting every Gap would flag everything undecided, so a Gap needs a specific ambiguity.
A code names one finding exactly, so a reader, a test or a filter can match it.

#### Unless

The Maintainer wants a subagent pass inside CI, which a billed, varying reading cannot gate.

## Consequences

### Pros

- CI keeps a deterministic gate under an honest name.
- The `adr` skill and `concise-decisions` flag the same `NotAccepted` and `Tension` findings.
- Each finding has one stable name across the script, the skill and its tests.

### Cons

- ADR Audit and ADR Coherence cost subagent readings on every run, and their findings can differ between runs.
- Callers of the old structural `audit` or `selfcheck` must switch to `validate`.
