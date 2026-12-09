---
type: Architecture Decision
title: "The audit is a script with an exit code, not a reading the Agent performs"
description: "adr_audit.py computes every structural check and exits 1 on a red finding"
tags: [adr]
status: accepted
accepted_on: 2026-10-24
provenance: "issue #27, 2026-10-24; the clause pinning eval fixtures was dropped when ADR-28-the-skill-carries-no-evals removed them; reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/scripts/adr_audit.py
---

# ADR-26: The audit is a script with an exit code, not a reading the Agent performs

## Decision

### The lens

#### Given

The issue asked for an audit that can gate CI, and every check it named is computable:

- schemas
- byte equality
- sequences
- git history
- link targets

An Agent reading records would be slow, billed and different on every run.

#### We prefer

`adr_audit.py` running every check with a fixed severity, and exiting 1 on any error, over a reading the Agent performs.
Severity is error for violations, and warning only for a one-way okf-yaml relation, a `.md` with no `.yml` source, and missing git history.
Freshness compares an in-memory `build()` with the files on disk, so the audit never writes.
A bundle's own templates and schema win over the skill's:

- `templates/`
- `record.schema.json`

#### Because

When a check can be computed, compute it in a script and let the Agent present the result.
Keep the Agent's reading for judgements a script cannot make, and this skill makes none of those about reasoning.

#### Unless

A check needs a judgement no script can make.

## Consequences

### Pros

- One command serves the Agent and CI with the same verdict.
- `okf_render.render` split into a pure `build` and a writer, and the golden bundle proved the split changed no bytes.

### Cons

- A severity is fixed in code, so changing one needs a new Decision Record.
