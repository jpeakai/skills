---
type: Architecture Decision
title: Tool Makefiles include the shared Make standard instead of their own quality configuration
description: Tools keep their own manifests, lockfiles and commands, and take every quality rule and threshold from make/
tags: [tooling, quality]
status: accepted, superseded in part by ADR-0016
accepted_on: 2026-12-07
provenance: Maintainer requirement in issue 83 to hold Tools to the same standard as skills after ADR-0012, measured when the Tool line width of 100 had drifted from the shared width of 120 and install.sh had only bash -n.
enforced_in:
  - make/python-project.mk
  - make/python-thresholds.mk
  - make/shell.mk
  - tools/*/Makefile
  - tools/*/pyproject.toml
  - tools/AGENTS.md
---

# ADR-0014: Tool Makefiles include the shared Make standard instead of their own quality configuration

## Relates to

- Supersedes the quality configuration clause of [ADR-0008](0008-self-contained-repository-tools.md) (Tools still own their manifests, lockfiles, commands, tests and maintenance instructions.)
- Superseded in part by [ADR-0016](0016-one-fragment-per-language.md) (the project-mode Python fragment clause; Tools include the one python.mk.)

## Decision

### The lens

#### Given

ADR-0008 made each Tool a self-contained uv project that maintains its own quality configuration, and ADR-0012 then moved the skill standard into make/, so the Tool copies of the width, rule set and thresholds drifted from the standard skills enforce.

#### We prefer

Tool subprojects under tools/ with their own manifests, lockfiles, commands and tests, whose Makefiles include a project-mode Python fragment and the other make/ fragments directly, over a quality configuration restated in each Tool

#### Because

a green make tools-ci then means the same tenets as every skill ci target, a tightening of the standard reaches Tools and skills in one change, and Tools are never published, so they need no fragment copies.

#### Unless

a Tool needs a toolchain the shared fragments cannot run, or Tools move out of this repository, where the make/ directory is unavailable.

## Consequences

### Pros

- No Tool sets its own line width, rule set or threshold, so Tools and skills cannot drift apart.
- Tool Makefiles shrink to includes plus genuinely Tool-specific targets.

### Cons

- A Tool's ci target runs only from a repository checkout that holds make/.
- Tightening the shared standard can fail every Tool and skill at once and needs their fixes in the same change.
