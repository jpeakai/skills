---
type: Architecture Decision
schemaVersion: 2
title: "Code is authoritative; drift is continuous, so is the audit"
description: "A doc that disagrees with the code is stale by default"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-9: Code is authoritative; drift is continuous, so is the audit

## Decision

### The lens

#### Given

The reason gooddocs exists is that **code is the source of truth and docs go stale.**
The maintainer wants to keep drift low by running the skill in another process, such as a `loop` or a schedule.
That run happens *while working*, not as a rare one-shot sweep.

#### We prefer

Treating the doc as stale by default when doc and code disagree, over treating either side as equally likely to be wrong.
The design is for **repeated, scoped** runs against actively-edited files, over a big one-shot.
The audit fan-out is wrapped as a reusable named dynamic workflow (`.claude/workflows/gooddocs-audit.js`) for loop/schedule use.

#### Because

"Doc is stale" as the default is what makes non-interactive autofix tractable at all.
A small scoped run can be repeated.

#### Unless

The doc is a spec or contract the code violates; then flag it, don't "fix" it.

## Consequences

### Pros

- Audit accepts an explicit path set (the loop case) instead of always globbing.
- Non-interactive autofix is tractable.

### Cons

- Each run covers only the paths it was given.
