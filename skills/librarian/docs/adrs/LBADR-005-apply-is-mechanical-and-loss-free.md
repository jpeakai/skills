---
type: Architecture Decision
schemaVersion: 2
title: "Apply is mechanical, history-preserving, and loss-free"
description: "Apply uses a closed set of operations that keep history and links"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
---

# LBADR-005: Apply is mechanical, history-preserving, and loss-free

## Decision

### The lens

#### Given

Reorganisation is only trustworthy if nothing is lost and nothing breaks.

#### We prefer

A closed operation set (create-stub / move / rename / extract / merge / link / symlink) with invariants, over free-form moves:

- `git mv` always
- repo-wide inbound-reference rewrite
- redirect stubs where external links may exist
- ADR ids immutable
- deletion not in the vocabulary (merge leaves a link)
- verification greps before done

#### Because

Renames that orphan inbound links, deletes disguised as moves, and renumbered ADRs that break citations all destroy more value than misplacement ever did.
An organisation change is done when every old path either resolves or intentionally redirects.
`git status` then shows renames, not a delete+add pair.

#### Unless

An operation can't meet that bar; then it's a finding for the user, not an action.

## Consequences

### Pros

- Every step is commit-sized and reversible.

### Cons

- Apply is slower than a naive move script.
- A plan row that can't be executed loss-free is reported back, not forced.
