---
type: Architecture Decision
schemaVersion: 2
title: "Documentation includes in-code docs"
description: "Docstrings and comments are audited like Markdown"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# GDADR-010: Documentation includes in-code docs

## Decision

### The lens

#### Given

Docstrings and explanatory comments are documentation and drift identically to `.md`.

#### We prefer

An audit scope that includes in-code docs (each unit tagged `markdown` or `in-code`), over auditing Markdown alone.
The audit's read-only invariant is enforced by giving verifier agents a read-only agent type, not by trusting a prompt.

#### Because

A comment that contradicts its code misleads as surely as a stale page.
A prompt can be ignored, but an agent type without write tools cannot edit.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Comments and docstrings get the same drift, slop and why scrutiny.

### Cons

- Audits read more files, so a scoped run takes longer.
