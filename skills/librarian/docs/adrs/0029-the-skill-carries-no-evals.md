---
type: Architecture Decision
title: "The skill carries no evals"
description: "The skill has no eval suite"
tags: [librarian]
status: accepted
accepted_on: 2026-10-24
enforced_in:
  - skills/librarian/AGENTS.md
---

# ADR-29: The skill carries no evals

## Relates to

- Supersedes [ADR-19](superseded/0019-permutation-axes-have-eval-cases.md).
- Ids 25 to 28 belong to the `adr` skill's log, which continues this sequence, so this record takes the next free number.

## Context

ADR-19 required a billed agent eval for every permutation axis value, with seed fixtures and an axis map under `evals/`.
The maintainer never wanted an eval suite for this skill, and ruled it removed.

## Decision

`evals/` is removed, and nothing in the development contract, the file map or the extension checklist asks for a case.
`make -C skills/librarian/scripts ci` stays the skill's gate.

## Consequences

A new mode, argument or repo-state class no longer lands with a case and a fixture.
`ARCHITECTURE.md` still names the permutation axes, but nothing claims they are covered.
The init write rule of ADR-18 stands; only its eval assertion goes.

## Lens

A test surface the maintainer did not ask for is a cost, not a safety net: remove it rather than keep it green.
