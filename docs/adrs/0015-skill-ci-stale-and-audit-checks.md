---
type: Architecture Decision
title: Skill ci reports stale pins and fails on a published vulnerability advisory
description: The shared make/ fragments add a reporting stale check and a gating audit, using uv and Bun, to every skill ci
tags: [tooling, quality, security]
status: accepted
accepted_on: 2026-12-07
provenance: Maintainer requirement in issue 100, raised in review of pull request 98, that each skill's ci target keeps its own tooling from going stale and fails on a dependency with a published CVE, with the stale policy recorded.
enforced_in:
  - make/ci.mk
  - make/python.mk
  - make/bun-ts.mk
  - skills/*/scripts/Makefile
---

# ADR-0015: Skill ci reports stale pins and fails on a published vulnerability advisory

## Relates to

- Extends [ADR-0012](0012-shared-skill-make-standard.md) (Adds network stale and audit checks to the shared skill Make standard.)

## Decision

### The lens

#### Given

The shared make/ fragments pin Ruff, mypy, complexipy and Biome for reproducible runs, skills declare dependencies in PEP 723 scripts and committed bun.lock files, nothing reported a stale pin or a published advisory, and an advisory lookup needs the network that the other checks only need on a first run.

#### We prefer

a stale check that only reports and an audit that fails ci, both run by every skill ci through the shared fragments with uv pip compile, uv audit, bun info, bun outdated and bun audit, an explicit OFFLINE=1 skip and a per-skill AUDIT_IGNORE list of accepted advisory IDs with reasons, over a failing stale check, bespoke registry or advisory scripts, or an audit that passes silently when the advisory service is unreachable

#### Because

a new release is routine and should prompt an update without blocking unrelated work, while a published advisory is a defect that ci must stop; the community tools already resolve versions and query OSV and the GitHub advisory database, so the fragments stay short, and an explicit skip keeps offline work deterministic without hiding an audit that did not run.

#### Unless

uv audit leaves preview with an incompatible interface, an advisory source becomes too unreliable for a gate, or the accepted advisory lists grow faster than upstream fixes remove them

## Consequences

### Pros

- A stale pin is visible in every ci run of each skill that uses it, and its fix is one version edit in make/.
- A new advisory in a skill dependency or a pinned tool fails that skill's ci.
- Accepted advisories are named in the skill Makefile beside the reason, so review sees each exception.

### Cons

- Every ci run makes registry and advisory requests, and ci without network fails unless OFFLINE=1 is set.
- An upstream advisory can fail a skill's ci with no change in this repository.
- uv audit is a preview feature and may change between uv releases.
