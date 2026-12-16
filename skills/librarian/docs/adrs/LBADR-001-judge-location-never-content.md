---
type: Architecture Decision
schemaVersion: 2
title: "The skill judges location, never content"
description: "The skill reports where content belongs, never whether it is good"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
---

# LBADR-001: The skill judges location, never content

## Decision

### The lens

#### Given

The maintainer runs separate skills for content quality (drift/staleness, prose, within-one-file structure).
The maintainer wants fine-grained independent control: organisation passes and quality passes must be composable without either being aware of the other.

#### We prefer

A closed verdict vocabulary about location, over judging content:

- missing
- misnamed
- misfiled
- unlinked
- duplicated

Extracted/moved content travels verbatim.
A section that looks wrong in transit is flagged for a content-quality pass, never fixed here.
The skill reads no sibling's files, because skills are self-contained.
It may name a sibling skill only as a pointer, such as `/adr setup`.

#### Because

Mixing organisation and quality would make apply-mode diffs unreviewable (moves hiding rewrites).
If a candidate feature needs to read a sentence to judge its *quality* rather than its *charter*, it belongs in a different skill.
Charter questions ("which document should hold this?") are in.
Quality questions ("is this good/true?") are out.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Apply diffs are pure moves and reviewable as such.
- The skill composes with any content-quality tooling.

### Cons

- Some obviously-stale text gets relocated untouched, which is correct.
