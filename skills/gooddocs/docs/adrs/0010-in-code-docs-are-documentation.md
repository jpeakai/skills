---
type: Architecture Decision
title: "Documentation includes in-code docs; the audit ports to a workflow"
description: "Docstrings and comments are audited, and the audit ports to a workflow"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-10: Documentation includes in-code docs; the audit ports to a workflow

## Context

Docstrings and explanatory comments are documentation and drift identically to `.md`.
The audit fan-out is orchestration-shaped, so it ports to a deterministic dynamic workflow that can run headless on a schedule.

## Decision

Audit scope includes in-code docs (each unit tagged `markdown` or `in-code`).
The workflow encodes *orchestration* in JS while *doctrine* (claim table, smell catalog) stays in the skill.
The workflow's agents **read it at runtime**, so there is one source of truth.
The audit's read-only invariant is enforced by giving verifier agents a read-only agent type, not by trusting a prompt.

## Consequences

Comments/docstrings get the same drift/slop/why scrutiny; the skill stays the doctrine and the workflow the orchestrator, never duplicating rules.

## Lens

When a skill's value is parallel fan-out, port *that* to a workflow and have it read the skill's doctrine.
Never copy the rules into the orchestrator, or they drift from each other.
