---
type: Architecture Decision
schemaVersion: 2
title: Every ci reports stale pins and fails on a published vulnerability advisory
description: The shared make/ fragments add a reporting stale check and a gating audit, using each package manager's native commands, to every ci
tags: [tooling, quality, security]
status: accepted
accepted_on: 2026-12-07
enforced_in:
  - make/ci.mk
  - make/uv.mk
  - make/bun.mk
  - make/pyproject.toml
  - make/package.json
  - skills/*/scripts/Makefile
  - tools/*/Makefile
---

# ADR-0015: Every ci reports stale pins and fails on a published vulnerability advisory

## Relates to

- Extends [ADR-0012](0012-shared-skill-make-standard.md) (Adds network stale and audit checks to the shared Make standard.)

## Decision

### The lens

#### Given

The shared make/ fragments pin their tools for reproducible runs.
Code declares its dependencies in manifests and lockfiles such as PEP 723 scripts, uv.lock and bun.lock.
Nothing reported a stale pin or a published advisory.
An advisory lookup needs the network that the other checks only need on a first run.

#### We prefer

A stale check that only reports and an audit that fails ci, both run by every ci through the shared fragments.
They use each package manager's own outdated and audit commands over committed manifests and lockfiles.
An explicit OFFLINE=1 skips them, and a per-Makefile AUDIT_IGNORE lists accepted advisory IDs with reasons.

Over any of these:

- a failing stale check
- bespoke registry or advisory scripts
- manifests generated at run time
- an audit that passes silently when the advisory service is unreachable

#### Because

A new release is routine and should prompt an update without blocking unrelated work, while a published advisory is a defect that ci must stop.
The community tools already resolve versions and query OSV and the GitHub advisory database, so the fragments stay short.
An explicit skip keeps offline work deterministic without hiding an audit that did not run.

#### Unless

Any of these happens:

- uv audit leaves preview with an incompatible interface
- an advisory source becomes too unreliable for a gate
- the accepted advisory lists grow faster than upstream fixes remove them

## Consequences

### Pros

- A stale pin is visible in every ci run that uses it, and its fix is one lockfile update in make/.
- A new advisory in a dependency or a pinned tool fails that ci.
- Accepted advisories are named in the Makefile beside the reason, so review sees each exception.

### Cons

- Every ci run makes registry and advisory requests, and ci without network fails unless OFFLINE=1 is set.
- An upstream advisory can fail a ci with no change in this repository.
- uv audit is a preview feature and may change between uv releases.
