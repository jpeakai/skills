---
type: Architecture Decision
title: "ADR Validate fails only on broken structure, and reports what needs a human as a warning"
description: "Curation, NotAccepted records and record names are warnings; broken structure stays an error"
tags: [adr]
status: proposed
accepted_on:
provenance: "Maintainer instruction in the review of PR #135, 2026-12-09, renamed from selfcheck to ADR Validate in the same review, 2026-12-10; awaiting the Maintainer's acceptance"
enforced_in:
  - skills/adr/scripts/adr_validate.py
  - skills/adr/SKILL.md
---

# ADR-32: ADR Validate fails only on broken structure, and reports what needs a human as a warning

## Relates to

- On acceptance, supersedes [ADR-26-audit-is-a-script](0026-audit-is-a-script.md) whole; this record restates every part of it that stays true.
- Named by [ADR-35-validate-audit-coherence-three-modes](0035-validate-audit-coherence-three-modes.md).

## Decision

### The lens

#### Given

ADR Validate can gate CI, and every structural check is computable:

- record shape
- sequences
- git history
- link targets

An Agent reading records would be slow, billed and different on every run.
ADR-26 fixed the severities so that a Proposed record, a curated record and a numbering gap all failed the exit code.
The Maintainer allows a Proposed record to be committed, and curates the set themselves.

#### We prefer

`adr_validate.py` running every check with a fixed severity, and exiting 1 only on an error, over failing on anything a human must still decide.

- Error for broken structure, as the structural checks find it.
  Partial supersession and a record in the wrong folder for its status are broken structure.
- Warning for what needs a human: a NotAccepted record, curation, and a record name outside the explicit-name shape.
  Curation is a changed or removed accepted record, or a numbering gap.
- Warning also for missing git history.

ADR Validate never writes.

#### Because

When a check can be computed, compute it in a script and let the Agent present the result.
A gate that fails on a pending human decision blocks the commit that asks for that decision.
A NotAccepted finding still tells every reader that the record's exact wording is not an approved decision.

#### Unless

A check needs a judgement no script can make, or the Maintainer wants a human decision to block CI.

## Consequences

### Pros

- A Proposed record can be committed and reviewed in a pull request without breaking the gate.
- The Maintainer's curation is reported for confirmation instead of reverted.

### Cons

- A warning can be ignored, so presenting the ADR Validate table remains the Agent's job.
