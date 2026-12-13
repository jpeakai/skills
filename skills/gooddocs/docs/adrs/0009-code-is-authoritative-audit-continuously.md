---
type: Architecture Decision
title: "Code is authoritative; drift is continuous, so is the audit"
description: "A doc that disagrees with the code is stale by default"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-9: Code is authoritative; drift is continuous, so is the audit

## Context

The reason gooddocs exists is that **code is the source of truth and docs go stale.**
The maintainer wants to keep drift low by running the skill in another process, such as a `loop` or a schedule.
That run happens *while working*, not as a rare one-shot sweep.

## Decision

State the premise explicitly: when doc and code disagree the doc is stale by default.
The only exception is a doc that is a spec/contract the code violates (flag, don't "fix").
Design for **repeated, scoped** runs against actively-edited files, and wrap the audit fan-out as a reusable named dynamic workflow (`.claude/workflows/gooddocs-audit.js`) for loop/schedule use.

## Consequences

Audit accepts an explicit path set (the loop case) instead of always globbing.
"Doc is stale" as the default is what makes non-interactive autofix tractable at all.

## Lens

When doc and code disagree, fix the doc unless it is a spec the code violates.
Prefer a small scoped run you can repeat over a big one-shot.
