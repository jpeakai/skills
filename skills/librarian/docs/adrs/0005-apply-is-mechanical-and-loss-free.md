---
type: Architecture Decision
title: "Apply is mechanical, history-preserving, and loss-free"
description: "Apply uses a closed set of operations that keep history and links"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
---

# ADR-5: Apply is mechanical, history-preserving, and loss-free

## Context

Reorganisation is only trustworthy if nothing is lost and nothing breaks.
Renames that orphan inbound links, deletes disguised as moves, and renumbered ADRs that break citations all destroy more value than misplacement ever did.

## Decision

Apply's closed operation set (create-stub / move / rename / extract / merge / link / symlink) with invariants:
- `git mv` always
- repo-wide inbound-reference rewrite
- redirect stubs where external links may exist
- ADR ids immutable
- deletion not in the vocabulary (merge leaves a link)
- verification greps before done

## Consequences

Apply is slower than a naive move script, and every step is commit-sized and reversible.
A plan row that can't be executed loss-free is reported back, not forced.

## Lens

An organisation change is done when every old path either resolves or intentionally redirects, and `git status` shows renames, not a delete+add pair.
If an operation can't meet that bar, it's a finding for the user, not an action.
