---
type: Architecture Decision
schemaVersion: 2
title: "Compliance resolves through a three-rung authority ladder"
description: "Declared dialect beats observed dialect, which beats the baseline"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/baseline.md
---

# LBADR-002: Compliance resolves through a three-rung authority ladder

## Decision

### The lens

#### Given

Research found no ecosystem-standard docs layout to enforce.
GitHub's health-file precedence, Diátaxis, and ADR conventions are strong defaults.
But real repos hold deliberate local choices (single-file ADR logs, federated scoped logs, Ways-of-Working in README instead of CONTRIBUTING).

#### We prefer

Declared dialect (`docs/CONVENTIONS.md`) > observed dialect (a pattern consistently followed, ≥3 instances) > researched baseline, over imposing the textbook layout.
Internal inconsistency resolves to the majority pattern, and the minority files are the findings.
Baseline-preferred migrations (e.g. log → file-per-decision) are recommendations, never findings.

#### Because

A skill that imposes the textbook layout over a working local dialect creates churn, not compliance.
The librarian enforces *coherence with the repo's own declared or demonstrated system*.
Never file a finding whose only evidence is "the baseline prefers otherwise".

#### Unless

The repo has no declared or demonstrated answer; then the baseline supplies one.

## Consequences

### Pros

- Two repos can both be fully compliant with different layouts.

### Cons

- The audit must state which rung answered each contested question.
