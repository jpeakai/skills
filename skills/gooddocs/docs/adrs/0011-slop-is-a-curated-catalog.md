---
type: Architecture Decision
title: "Slop is a curated, maintainer-grown catalog; pruning it is the one sanctioned deletion"
description: "Pruning catalogued slop is the one sanctioned deletion"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/resources/slop_smells.md
---

# ADR-11: Slop is a curated, maintainer-grown catalog; pruning it is the one sanctioned deletion

## Context

AI-authored docs accrete recognizable **slop**: self-addressed task notes, deletable filler, hard-coded value lists that duplicate code and make refactors expensive.
The maintainer will grow this list over time as new smells surface.

## Decision

`resources/slop_smells.md` is an append-only catalog with a fixed entry template, and audit emits `category: slop` findings.
**Pruning identified slop is allowed**, whereas deleting *drifted* content is not (that stays fix-or-flag).

## Consequences

The skill sharpens as the catalog grows with zero code changes; deletion stays principled.

## Lens

Separate "content that should not exist" (slop → prune) from "content that is stale" (drift → fix-or-flag); only the former may be deleted.
Every line must survive the delete test; value lists live in code, not prose.
