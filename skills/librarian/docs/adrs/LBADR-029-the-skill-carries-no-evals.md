---
type: Architecture Decision
schemaVersion: 2
title: "The skill carries no evals"
description: "The skill has no eval suite"
tags: [librarian]
status: accepted
accepted_on: 2026-10-24
enforced_in:
  - skills/librarian/AGENTS.md
---

# LBADR-029: The skill carries no evals

## Decision

### The lens

#### Given

A billed agent eval for every permutation axis value would need seed fixtures and an axis map under `evals/`.
The maintainer does not want an eval suite for this skill.

#### We prefer

No `evals/` folder, over a case for every axis value.
Nothing in the development contract, the file map or the extension checklist asks for a case.
`make -C skills/librarian/scripts ci` stays the skill's gate.

#### Because

A test surface the maintainer did not ask for is a cost, not a safety net: remove it rather than keep it green.

#### Unless

The maintainer asks for an eval suite.

## Consequences

### Pros

- A new mode, argument or repo-state class lands without a case or a fixture.

### Cons

- `ARCHITECTURE.md` still names the permutation axes, but nothing claims they are covered.
