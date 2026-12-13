---
type: Architecture Decision
title: "Audit is the default mode"
description: "A bare invocation audits; writing needs an explicit target"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-1: Audit is the default mode

## Context

"Incorrect documentation is worse than missing documentation" (Write the Docs "Current" principle).
Stale docs actively mislead, and the user's primary ask was corroborating docs against code reality.

## Decision

Bare `/gooddocs` audits; writing requires an explicit target.

## Consequences

The skill never silently rewrites; every write is preceded by at least a mini-audit of carried-forward claims.

## Lens

Any new feature must answer "does this help docs be *true*?" before "does this help docs be *pretty*?": truth features win ties.
