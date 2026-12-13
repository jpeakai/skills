---
type: Architecture Decision
schemaVersion: 2
title: "Documentation includes in-code docs; the audit ports to a workflow"
description: "Docstrings and comments are audited, and the audit ports to a workflow"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-10: Documentation includes in-code docs; the audit ports to a workflow

## Decision

### The lens

#### Given

Docstrings and explanatory comments are documentation and drift identically to `.md`.
The audit fan-out is orchestration-shaped, so it ports to a deterministic dynamic workflow that can run headless on a schedule.

#### We prefer

An audit scope that includes in-code docs (each unit tagged `markdown` or `in-code`), over auditing Markdown alone.
The workflow encodes *orchestration* in JS while *doctrine* (claim table, smell catalog) stays in the skill, over copying the rules into the workflow.
The workflow's agents **read it at runtime**, so there is one source of truth.
The audit's read-only invariant is enforced by giving verifier agents a read-only agent type, not by trusting a prompt.

#### Because

When a skill's value is parallel fan-out, port *that* to a workflow and have it read the skill's doctrine.
Never copy the rules into the orchestrator, or they drift from each other.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Comments and docstrings get the same drift, slop and why scrutiny.
- The skill stays the doctrine and the workflow the orchestrator, never duplicating rules.

### Cons

- Every workflow run depends on reading the skill's files.
