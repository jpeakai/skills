---
type: Architecture Decision
schemaVersion: 2
title: "Slop is a curated, maintainer-grown catalog; pruning it is the one sanctioned deletion"
description: "Pruning catalogued slop is the one sanctioned deletion"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/resources/slop_smells.md
---

# GDADR-011: Slop is a curated, maintainer-grown catalog; pruning it is the one sanctioned deletion

## Decision

### The lens

#### Given

AI-authored docs accrete recognizable **slop**: self-addressed task notes, deletable filler, hard-coded value lists that duplicate code and make refactors expensive.
The maintainer will grow this list over time as new smells surface.

#### We prefer

`resources/slop_smells.md` as an append-only catalog with a fixed entry template, over judging slop case by case.
Audit emits `category: slop` findings.
**Pruning identified slop is allowed**, whereas deleting *drifted* content is not (that stays fix-or-flag).

#### Because

"Content that should not exist" (slop → prune) is separate from "content that is stale" (drift → fix-or-flag).
Every line must survive the delete test.
Value lists live in code, not prose.

#### Unless

The content is stale rather than slop; then it is fixed or flagged, never deleted.

## Consequences

### Pros

- The skill sharpens as the catalog grows with zero code changes.
- Deletion stays principled.

### Cons

- The catalog only grows.
