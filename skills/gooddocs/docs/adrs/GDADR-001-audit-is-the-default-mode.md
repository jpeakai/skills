---
type: Architecture Decision
schemaVersion: 2
title: "Audit is the default mode"
description: "A bare invocation audits; writing needs an explicit target"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
---

# GDADR-001: Audit is the default mode

## Decision

### The lens

#### Given

"Incorrect documentation is worse than missing documentation" (Write the Docs "Current" principle).
Stale docs actively mislead, and the user's primary ask was corroborating docs against code reality.

#### We prefer

Bare `/gooddocs` auditing, with writing requiring an explicit target, over writing by default.

#### Because

Any new feature must answer "does this help docs be *true*?" before "does this help docs be *pretty*?".
Truth features win ties.

#### Unless

The user names an explicit target to write.

## Consequences

### Pros

- The skill never silently rewrites.

### Cons

- Every write is preceded by at least a mini-audit of carried-forward claims.
