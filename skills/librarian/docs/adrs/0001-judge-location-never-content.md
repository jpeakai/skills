---
type: Architecture Decision
title: "The skill judges location, never content"
description: "The skill reports where content belongs, never whether it is good"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
---

# ADR-1: The skill judges location, never content

## Context

The maintainer runs separate skills for content quality (drift/staleness, prose, within-one-file structure).
The maintainer wants fine-grained independent control: organisation passes and quality passes must be composable without either being aware of the other.
Mixing them would also make apply-mode diffs unreviewable (moves hiding rewrites).

## Decision

The librarian's verdict vocabulary is closed:
- missing
- misnamed
- misfiled
- unlinked
- duplicated

Extracted/moved content travels verbatim; a section that looks wrong in transit is flagged for a content-quality pass, never fixed here.
The skill names no sibling skill and reads no sibling's files (skills are self-contained).

## Consequences

- Apply diffs are pure moves and reviewable as such.
- The skill composes with any content-quality tooling.
- Some obviously-stale text gets relocated untouched, which is correct.

## Lens

If a candidate feature needs to read a sentence to judge its *quality* rather than its *charter*, it belongs in a different skill.
Charter questions ("which document should hold this?") are in; quality questions ("is this good/true?") are out.
