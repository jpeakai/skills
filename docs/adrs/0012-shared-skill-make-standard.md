---
type: Architecture Decision
title: Makefiles include one shared Make standard from the repository's make directory
description: Every Makefile that checks code includes make/ fragments directly, and plugins omit them as maintenance tools
tags: [tooling, quality]
status: accepted
accepted_on: 2026-12-07
provenance: Maintainer requirement in issue 54 to consolidate repeated Makefile targets so that every ci target guarantees the same coding standard whatever the scripting language. The maintainer extended it from skills to every Makefile that checks code in issue 110.
enforced_in:
  - make/
  - skills/*/scripts/Makefile
  - tools/*/Makefile
  - tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py
  - Makefile
  - CODING_STANDARDS.md
generated: { by: human:maintainer, at: 2026-12-07T00:00:00Z }
---

# ADR-0012: Makefiles include one shared Make standard from the repository's make directory

## Relates to

- Supersedes the quality configuration clause of [ADR-0008](0008-self-contained-repository-tools.md) (Tools still own their manifests, lockfiles, commands, tests and maintenance instructions.)

## Decision

### The lens

#### Given

Some Makefiles each restated the same format, lint, type, test, coverage and complexity rules, so every tightening needed an edit in each copy and any copy could drift from the standard, and installed skills run only their runtime scripts.

#### We prefer

refactored common language specific fragments under make/, one per language, with shared tooling configurations, included directly by each Makefile that checks code and left out of plugin output, over local rule sets or fragment copies

#### Because

we want to develop all agents skills and new agent skills in a consistent and repeatable way that is robust to fragmentation and misalignment of practices.

#### Unless

we find this practice of centralised common Makefile fragments is adding more operational costs than the value we derive from the practice and another subsequent practice can improve upon lowering operational maintenance costs of developing and maintaining agent skills to a high quality

## Consequences

### Pros

- A green ci means the same tenets wherever it runs, and no Makefile can lower a threshold or width.
- Each Makefile shrinks to includes plus genuinely local targets.
- Root discovery asks Make for a ci target, so composites can live in the shared make/ci.mk fragment.

### Cons

- A ci target runs only from a repository checkout, not from an installed plugin.
- Tightening the shared standard can fail every Makefile at once and needs their fixes in the same change.
