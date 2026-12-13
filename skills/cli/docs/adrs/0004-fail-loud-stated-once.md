---
type: Architecture Decision
title: "Fail-loud is a cross-cutting invariant, stated once"
description: "Conventions that apply to every pattern live once in SKILL.md"
tags: [cli]
status: accepted
accepted_on:
enforced_in:
  - skills/cli/SKILL.md
---

# ADR-0004: Fail-loud is a cross-cutting invariant, stated once

## Context

Every source tool shares the same discipline (no silent degradation, fail-loud root discovery, loud missing-dep), echoing the repo's escalators-not-stairs rule.
Repeating it in six resources would bloat them and drift.

## Decision

State the conventions once in `SKILL.md`; resources reference them.

## Consequences

Resources stay focused on their mechanism; the contract is DRY.

## Lens

A convention that applies to *every* pattern belongs in the always-loaded router, stated once: not re-derived in each leaf.
