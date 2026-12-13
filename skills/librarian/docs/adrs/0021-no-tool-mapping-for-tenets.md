---
type: Architecture Decision
schemaVersion: 2
title: "The skill ships no tool mapping for the coding tenets"
description: "The skill ships the tenets and names no tools"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/coding_standards_template.md
---

# ADR-21: The skill ships no tool mapping for the coding tenets

## Relates to

- Supersedes [ADR-20](0020-coding-standards-carry-six-tenets.md)'s portable mapping clause, and leaves the six tenets standing.

## Decision

### The lens

#### Given

ADR-20 shipped a table mapping each tenet to tools and flags for four stacks.
Tool names, flags and config keys change faster than the skill does, so that table would go stale.

#### We prefer

A template carrying the six tenets and the per-language section shape only, over shipping a tool mapping.
Init maps each tenet to the tools the repo already uses.
A tenet with no enforcing tool is written as a gap for the maintainer, never a guessed tool.

#### Because

Ship the rule, not the tool invocation.
What a repo must enforce is stable, and how a tool enforces it belongs to the repo.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- The skill makes no claim about any tool's flags, so nothing in it drifts when a tool changes.

### Cons

- A repo with no tools yet starts with gaps rather than suggestions.
