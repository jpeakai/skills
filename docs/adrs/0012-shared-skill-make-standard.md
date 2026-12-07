---
type: Architecture Decision
title: Skill Makefiles include one shared Make standard from the repository's make directory
description: Skill Makefiles include make/ fragments directly, and plugins omit them as maintenance tools
tags: [tooling, quality]
status: accepted
accepted_on: 2026-12-07
provenance: Maintainer requirement in issue 54 to consolidate repeated skill Makefile targets so that every skill's ci target guarantees the same coding standard whatever the scripting language. Each skill first complied in its own pull request (#86 to
enforced_in:
  - make/
  - skills/*/scripts/Makefile
  - tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py
  - Makefile
  - CODING_STANDARDS.md
generated: { by: human:maintainer, at: 2026-12-07T00:00:00Z }
---

# ADR-0012: Skill Makefiles include one shared Make standard from the repository's make directory

## Decision

### The lens

#### Given

Some skill Makefiles each restated the same format, lint, type, test, coverage and complexity rules, so every tightening needed an edit in each copy and any copy could drift from the standard, and installed skills run only their runtime scripts.

#### We prefer

refactored common language specific fragments under make/, with shared tooling configurations, included directly by each skill Makefile and left out of plugin output, over per-skill rule sets or fragment copies generated into every skill

#### Because

we want to develop all agents skills and new agent skills in a consistent and repeatable way that is robust to fragmentation and misalignment of practices.

#### Unless

we find this practice of centralised common Makefile fragments is adding more operational costs than the value we derive from the practice and another subsequent practice can improve upon lowering operational maintenance costs of developing and maintaining agent skills to a high quality

## Consequences

### Pros

- A green ci means the same tenets in every skill, and no skill can lower a threshold or width.
- Skill Makefiles shrink to includes plus genuinely skill-specific targets.
- Root discovery asks Make for a ci target, so composites can live in the shared make/ci.mk fragment.

### Cons

- A skill's ci target runs only from a repository checkout, not from an installed plugin.
- Tightening the shared standard can fail every skill at once and needs their fixes in the same change.
