---
type: Architecture Decision
title: "Compliance resolves through a three-rung authority ladder"
description: "Declared dialect beats observed dialect, which beats the baseline"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/baseline.md
---

# ADR-2: Compliance resolves through a three-rung authority ladder

## Context

Research found no ecosystem-standard docs layout to enforce.
GitHub's health-file precedence, Diátaxis, and ADR conventions are strong defaults.
But real repos hold deliberate local choices (single-file ADR logs, federated scoped logs, Ways-of-Working in README instead of CONTRIBUTING).
A skill that imposes the textbook layout over a working local dialect creates churn, not compliance.

## Decision

Declared dialect (`docs/CONVENTIONS.md`) > observed dialect (a pattern consistently followed, ≥3 instances) > researched baseline.
Internal inconsistency resolves to the majority pattern; the minority files are the findings.
Baseline-preferred migrations (e.g. log → file-per-decision) are recommendations, never findings.

## Consequences

The audit must state which rung answered each contested question; two repos can both be fully compliant with different layouts.

## Lens

The librarian enforces *coherence with the repo's own declared or demonstrated system*, and only invents an answer (baseline) where the repo has none.
Never file a finding whose only evidence is "the baseline prefers otherwise".
