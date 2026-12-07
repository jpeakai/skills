---
type: Architecture Decision
title: Skill and Tool Makefiles include one shared Make standard from the repository's make directory
description: Skill and Tool Makefiles include one make/ fragment per language directly, and plugins omit them as maintenance tools
tags: [tooling, quality]
status: accepted
accepted_on: 2026-12-07
provenance: Maintainer requirement in issue 54 to consolidate repeated skill Makefile targets so that every skill's ci target guarantees the same coding standard whatever the scripting language. Each skill first complied in its own pull request. The maintainer extended the standard to Tools in issues 83 and 110, with one fragment per language.
enforced_in:
  - make/
  - skills/*/scripts/Makefile
  - tools/*/Makefile
  - tools/*/pyproject.toml
  - tools/AGENTS.md
  - tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py
  - Makefile
  - CODING_STANDARDS.md
generated: { by: human:maintainer, at: 2026-12-07T00:00:00Z }
---

# ADR-0012: Skill and Tool Makefiles include one shared Make standard from the repository's make directory

## Relates to

- Supersedes the quality configuration clause of [ADR-0008](0008-self-contained-repository-tools.md) (Tools still own their manifests, lockfiles, commands, tests and maintenance instructions.)

## Decision

### The lens

#### Given

Some skill and Tool Makefiles each restated the same format, lint, type, test, coverage and complexity rules, so every tightening needed an edit in each copy and any copy could drift from the standard, and installed skills run only their runtime scripts.

#### We prefer

refactored common language specific fragments under make/, one per language, with shared tooling configurations, included directly by each skill and Tool Makefile and left out of plugin output, where a layout difference such as a Tool's uv project is a mode inside the language's fragment, over per-skill or per-Tool rule sets, a second fragment for the same language, or fragment copies generated into every skill

#### Because

we want to develop all agents skills and new agent skills in a consistent and repeatable way that is robust to fragmentation and misalignment of practices.

#### Unless

we find this practice of centralised common Makefile fragments is adding more operational costs than the value we derive from the practice and another subsequent practice can improve upon lowering operational maintenance costs of developing and maintaining agent skills to a high quality

## Consequences

### Pros

- A green ci means the same tenets in every skill and Tool, and none can lower a threshold or width.
- Skill and Tool Makefiles shrink to includes plus genuinely local targets.
- A new check, such as the stale and audit network checks, reaches every skill and Tool in one change.
- Root discovery asks Make for a ci target, so composites can live in the shared make/ci.mk fragment.

### Cons

- A skill's or Tool's ci target runs only from a repository checkout, not from an installed plugin.
- Tightening the shared standard can fail every skill and Tool at once and needs their fixes in the same change.
- A fragment with more than one layout mode must be checked in each mode when it changes.
