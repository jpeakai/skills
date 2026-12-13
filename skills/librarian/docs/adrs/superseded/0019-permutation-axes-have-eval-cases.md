---
type: Architecture Decision
title: "Every permutation axis value has an eval case, and the axis map lives with the evals"
description: "Every permutation axis value has an eval case"
tags: [librarian]
status: superseded by ADR-29
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/ARCHITECTURE.md
---

# ADR-19: Every permutation axis value has an eval case, and the axis map lives with the evals

## Relates to

- Superseded by [ADR-29](../0029-the-skill-carries-no-evals.md) (the skill carries no evals).

## Context

The skill expands along five axes (mode, argument, dialect rung, repo state, index trigger), and nothing showed which combinations had ever been run.
The first live sweep found two grader defects and one fixture too thin to migrate, none visible from reading SKILL.md.

## Decision

`ARCHITECTURE.md` diagrams each mode at two densities; `evals/README.md` holds the axis table and maps every axis value to at least one case.
Cases are pinned to a cheap model, grade read-only modes on the final message and mutating modes on the workspace, and judge structure only (ADR-1).

## Consequences

A new mode, argument or repo-state class lands with its axis row, its case and its fixture.
A live sweep is a release check, not a CI gate, because every case is a billed session.

## Lens

A permutation nobody has run is a permutation nobody has seen; cover each axis value once before trusting the cross-product.
