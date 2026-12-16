---
type: Architecture Decision
schemaVersion: 2
title: "CODING_STANDARDS.md carries seven baseline tenets, each mapped to the repo's own enforcing tool"
description: "Seven baseline tenets, each mapped to a tool the repo already uses"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/coding_standards_template.md
---

# LBADR-020: CODING_STANDARDS.md carries seven baseline tenets, each mapped to the repo's own enforcing tool

## Relates to

- Extends [LBADR-015](LBADR-015-coding-standards-is-required.md).

## Decision

### The lens

#### Given

LBADR-015 gives coding standards a home but no floor, so an empty stub would leave every repo starting from nothing.
The maintainer holds seven tenets for every codebase regardless of language.
Tool names, flags and config keys change faster than the skill does, so a shipped table mapping tenets to tools would go stale.

#### We prefer

`resources/coding_standards_template.md` carrying the seven tenets and the per-language section shape, over an empty stub or a shipped tool mapping:

- autoformatting is a must
- linting on the strictest rule set, with every warning an error
- type checking on the strictest rule set
- unit test coverage above 90%
- never use mocks, always test real code
- never write tests that are tautologies of the implementation
- complexity is measured and capped wherever the stack has a tool for it

Each language the repo ships gets a section mapping every tenet to the tool, config key or gate that enforces it.
Init maps each tenet to the tools the repo already uses (rung 2).
Complexity thresholds live in the tool's config, and a breach fails the build.

#### Because

A standard with no enforcing tool is a wish.
Ship the rule, not the tool invocation.
What a repo must enforce is stable, and how a tool enforces it belongs to the repo.
Where a metric exists, gate on it.
Where it does not, say so rather than inventing a proxy.

#### Unless

No tool can enforce the tenet; then it is written as a gap for the maintainer, never a guessed tool.

## Consequences

### Pros

- Init writes a CODING_STANDARDS.md that is never empty.
- Audit reports a missing tenet as an Error and an unmapped one as a Warning, structurally only (LBADR-001).
- The skill makes no claim about any tool's flags, so nothing in it drifts when a tool changes.

### Cons

- Every language in a repo needs its own mapping section.
- A repo with no tools yet starts with gaps rather than suggestions.
- Stacks without a complexity tool get no complexity limit.
