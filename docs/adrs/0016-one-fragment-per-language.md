---
type: Architecture Decision
title: Keep one shared make fragment per language, with layout modes inside it
description: Skills and Tools include the same python.mk, which switches to project mode when a pyproject.toml sits beside the Makefile
tags: [tooling, quality]
status: proposed
accepted_on:
provenance: Maintainer requirement in issue 110, after ADR-0014 added make/python-project.mk and make/python-thresholds.mk beside make/python.mk, contradicting ADR-0012's language specific fragments and leaving Tools without the stale and audit checks of ADR-0015.
enforced_in:
  - make/python.mk
  - make/README.md
  - tools/*/Makefile
---

# ADR-0016: Keep one shared make fragment per language, with layout modes inside it

## Relates to

- Supersedes the project-mode Python fragment clause of [ADR-0014](0014-tools-shared-make-standard.md) (Tools still include the shared make/ fragments and keep their own manifests, lockfiles, commands and tests.)

## Decision

### The lens

#### Given

ADR-0012 refactored common language specific fragments under make/, and ADR-0014 then gave Tools a second Python fragment with a third file for the shared thresholds, so the stale and audit checks ADR-0015 added to python.mk never reached Tools.

#### We prefer

one fragment per language, python.mk for every skill script and every Tool, which selects project mode when a pyproject.toml sits beside the including Makefile and runs the same pinned tools, rules and thresholds in both modes, over a separate fragment per project layout

#### Because

a check added to the language's fragment then reaches every skill and Tool in one change, and a second fragment for the same language is the fragmentation of practice ADR-0012 exists to prevent.

#### Unless

a layout needs a toolchain the language's fragment cannot run, or the modes diverge so far that one fragment stops being readable.

## Consequences

### Pros

- make/ holds exactly one Python fragment, and Tools gain the stale check and the audit of their uv.lock.
- Ruff, mypy and complexipy versions come from the pins in python.mk for skills and Tools alike.

### Cons

- python.mk carries two layouts behind a conditional, so a change to one mode must be checked in the other.
