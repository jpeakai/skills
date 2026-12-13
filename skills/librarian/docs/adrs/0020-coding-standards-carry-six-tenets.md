---
type: Architecture Decision
schemaVersion: 2
title: "CODING_STANDARDS.md always carries six baseline tenets, mapped to each stack's enforcing tool"
description: "Six baseline tenets, each mapped to an enforcing tool"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/coding_standards_template.md
---

# ADR-20: CODING_STANDARDS.md always carries six baseline tenets, mapped to each stack's enforcing tool

## Relates to

- Extends [ADR-15](0015-coding-standards-is-required.md).

## Decision

### The lens

#### Given

ADR-15 gave coding standards a home but no floor, so init wrote an empty stub and every repo started from nothing.
The maintainer holds six tenets for every codebase regardless of language.

#### We prefer

`resources/coding_standards_template.md` carrying the six tenets, over an empty stub:

- autoformatting is a must
- linting on the strictest rule set, with every warning an error
- type checking on the strictest rule set
- unit test coverage above 90%
- never use mocks, always test real code
- never write tests that are tautologies of the implementation

Each language the repo ships gets a section mapping every tenet to the tool, config key or gate that enforces it.
A portable mapping table seeds Python, TypeScript, Go and Rust.
Tools the repo already uses win (rung 2).
(Superseded by ADR-21.)

#### Because

A standard with no enforcing tool is a wish.
Map every tenet to the config or gate that fails the build.

#### Unless

No tool can enforce the tenet; only then is review named as its gate.

## Consequences

### Pros

- Init writes a CODING_STANDARDS.md that is never empty.
- Audit flags a missing tenet (🔴) or an unmapped one (🟡), structurally only (ADR-1).

### Cons

- Every language in a repo needs its own mapping section.
