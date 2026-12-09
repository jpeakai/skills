---
type: Architecture Decision
title: "the audit is a script with an exit code, not a reading the agent performs"
description: "the audit is a script with an exit code, not a reading the agent performs"
tags: [adr]
status: "accepted, partially superseded by ADR-28 (the eval fixtures it pins are gone)"
accepted_on: 2026-10-24
provenance: "2026-10-24, issue #27"
---

# ADR-26: the audit is a script with an exit code, not a reading the agent performs

- **Status:** Accepted (2026-10-24, issue #27); partially superseded by ADR-28 (the eval fixtures it pins are gone).

## Context

The issue asked for an audit that can gate CI, and every check it named is computable: schemas, byte equality, sequences, git history, link targets.
An agent reading records would be slow, billed, and different on every run.

## Decision

`adr_audit.py` runs all eight checks and exits 1 on any 🔴 finding, so one command serves the agent and CI.
Severity is fixed per check: 🔴 for violations, 🟡 only for a one-way okf-yaml relation, a `.md` with no `.yml` source, and missing git history.
Freshness compares an in-memory `build()` with the files on disk, so the audit never writes, and a bundle's own `templates/` and `record.schema.json` win over the skill's.

## Consequences

`okf_render.render` split into `build` (pure) and a writer, with the golden bundle proving the split changed no bytes.
Both eval fixtures are pinned in `test_adr_audit.py`, so a failing live eval means the agent, not the script.

## Lens

When a check can be computed, compute it in a script and let the agent present the result.
Keep the agent's reading for judgements a script cannot make, and this skill makes none of those about reasoning.
