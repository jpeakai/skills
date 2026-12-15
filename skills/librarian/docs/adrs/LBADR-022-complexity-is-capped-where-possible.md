---
type: Architecture Decision
schemaVersion: 2
title: "Complexity is capped wherever the stack has a tool for it"
description: "A seventh tenet caps complexity wherever the stack has a tool for it"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/coding_standards_template.md
---

# LBADR-022: Complexity is capped wherever the stack has a tool for it

## Relates to

- Extends [LBADR-020](LBADR-020-coding-standards-carry-six-tenets.md) with a seventh tenet.

## Decision

### The lens

#### Given

The six tenets cap formatting, lint, types and coverage, but not how tangled the code gets.
Cyclomatic complexity and Halstead metrics (as radon reports them for Python) measure that, though not every stack has such a tool.

#### We prefer

A seventh tenet, over leaving complexity unmeasured: complexity is measured and capped wherever the stack has a tool for it.
Thresholds live in the tool's config, and a breach fails the build.
Per LBADR-021 the template names no tool.

#### Because

Where a metric exists, gate on it.
Where it does not, say so rather than inventing a proxy.

#### Unless

The stack has no complexity tool.
This is the one tenet allowed to say "no complexity tool for this stack".

## Consequences

### Pros

- The init eval checks for the complexity tenet alongside the other six.

### Cons

- Stacks without a tool get no complexity limit.
