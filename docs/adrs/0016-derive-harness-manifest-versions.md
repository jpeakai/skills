---
type: Architecture Decision
title: Author each plugin version once and derive the harness manifest versions
description: A PR bumps only the pack-root plugin.json; plugin sync writes that version into the Claude and Codex manifests
tags: [release]
status: proposed
accepted_on:
provenance: Maintainer request in issue 127 after parallel PRs conflicted on the same version bump across three manifests per plugin.
enforced_in:
  - tools/plugin-ci/src/plugin_ci/commands/manifests.py
  - tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py
  - tools/plugin-ci/src/plugin_ci/commands/plugin_mirrors.py
  - tools/plugin-ci/tests/test_sync_plugins.py
  - tools/plugin-ci/tests/test_plugin_mirrors.py
---

# ADR-0016: Author each plugin version once and derive the harness manifest versions

## Relates to

- Extends [ADR-0007](0007-publish-generated-plugin-mirrors.md) (Adds the derived manifest versions to the generated output that publication commits.)

## Decision

### The lens

#### Given

Each plugin carries three manifests with one shared version, so a version bump touched three files per plugin and parallel PRs conflicted on every one of them.

#### We prefer

the pack-root `plugin.json` as the only authored version, with plugin sync writing it into `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`, over authoring the same version in all three manifests

#### Because

a bump becomes a one-line change per plugin, the main-branch publisher already regenerates and commits generated output before tagging, and every other manifest field stays authored

#### Unless

a harness needs a version that differs from the pack's release version

## Consequences

### Pros

- A version bump changes one file per plugin, so parallel PRs conflict at most once per plugin.
- Release tags read the authored version, and the tagged commit carries matching derived versions.

### Cons

- Main briefly holds stale derived versions between a merge and successful publication.
- `check-worktree` treats both derived manifests as generated, so it no longer flags an uncommitted authored edit to their other fields.
