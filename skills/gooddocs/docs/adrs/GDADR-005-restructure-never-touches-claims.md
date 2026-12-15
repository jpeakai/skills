---
type: Architecture Decision
schemaVersion: 2
title: "Restructure is a distinct mode that never touches claims"
description: "Restructure changes shape only and keeps every claim verbatim"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/structure.md
---

# GDADR-005: Restructure is a distinct mode that never touches claims

## Decision

### The lens

#### Given

The maintainer wants the skill to improve the *structural* readability of existing docs and spec/plan files.
Folding this into write mode would invite silent rewording of technical content during what should be a shape-only operation.
Structure has its own evidence base (layer-cake scanning, ~20-28% of words read, 4±1 chunking) and its own rulebook.

#### We prefer

A third mode with a hard contract, over folding restructuring into write mode.
The contract has three parts:

- an outline-first proposal
- claims preserved verbatim
- suspected-wrong claims flagged for audit rather than fixed inline

Rules live in `resources/structure.md`, which also feeds write mode (step 3).
Whitespace guidance is justified by chunking/scanning evidence only.
The widely-cited "Lin 2004 whitespace +20% comprehension" number is a debunked secondary-referencing error and must not be cited.

#### Because

Shape changes and content changes never share a pass.
If a restructure tempts you to fix a claim, that's a mode switch the user must see, not a drive-by edit.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Restructure PRs are reviewable as pure moves.
- Meaning changes can't hide inside reformatting (the same two-hats discipline the `refactor` skill applies to code).

### Cons

- A wrong claim found during a restructure waits for a separate pass.
