---
type: Architecture Decision
title: Skill gates include one shared Make standard from the repository's make directory
description: Skill Makefiles include make/ fragments directly, and plugins omit them as maintenance tools
tags: [tooling, quality]
status: proposed
accepted_on: 2026-12-06
provenance: Maintainer requirement in issue 54 to consolidate repeated skill Makefile targets so that every skill's ci target guarantees the same coding standard whatever the scripting language, landing in one pull request, with fragments included in place rather than copied into each skill.
enforced_in:
  - make/
  - skills/*/scripts/Makefile
  - tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py
  - Makefile
  - CODING_STANDARDS.md
generated: { by: human:maintainer, at: 2026-12-06T00:00:00Z }
---

<!-- GENERATED from ADR-0012 by okf_render.py. Do not edit; edit the .yml and regenerate. -->

## Decision

### The lens

#### Given

Six skill Makefiles restated format, lint, type, test, coverage and complexity rules with different widths, rule sets and thresholds, so a passing ci meant different things in different skills, and installed skills run only their runtime scripts.

#### We prefer

one Python, one Bun TypeScript and one shell fragment under make/, with shared Ruff and Biome configuration, included directly by each skill Makefile and left out of plugin output, over per-skill rule sets or fragment copies generated into every skill

#### Because

each rule and threshold then has one authored definition, a new test file is gated without a Makefile edit, nothing is generated that can go stale, and published skills carry only what runs at runtime

#### Unless

installed skills must run their own quality gate outside the repository, which would require shipping the fragments with each skill

## Consequences

### Pros

- A green ci means the same tenets in every skill, and no skill can lower a threshold or width.
- Skill Makefiles shrink to includes plus genuinely skill-specific targets.
- Root discovery asks Make for a ci target, so composites can live in the shared gate fragment.

### Cons

- A skill's gate runs only from a repository checkout, not from an installed plugin.
- Tightening the shared standard can fail every skill at once and needs their fixes in the same change.
