---
type: Architecture Decision
title: "Complexity is capped wherever the stack has a tool for it"
description: "A seventh tenet caps complexity wherever the stack has a tool for it"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/coding_standards_template.md
---

# ADR-22: Complexity is capped wherever the stack has a tool for it

## Relates to

- Extends [ADR-20](0020-coding-standards-carry-six-tenets.md) with a seventh tenet.

## Context

The six tenets cap formatting, lint, types and coverage, but not how tangled the code gets.
Cyclomatic complexity and Halstead metrics (as radon reports them for Python) measure that, though not every stack has such a tool.

## Decision

A seventh tenet: complexity is measured and capped wherever the stack has a tool for it.
Thresholds live in the tool's config, and a breach fails the build.
It is the one tenet allowed to say "no complexity tool for this stack"; per ADR-21 the template names no tool.

## Consequences

The init eval checks for the complexity tenet alongside the other six.

## Lens

Where a metric exists, gate on it; where it does not, say so rather than inventing a proxy.
