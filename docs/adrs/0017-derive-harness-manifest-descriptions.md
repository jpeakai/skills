---
type: Architecture Decision
schemaVersion: 2
title: Author each plugin description once and derive the harness manifest descriptions
description: A PR edits only the plugin-root plugin.json description; plugin sync writes it into the Claude and Codex manifests
tags: [release]
status: accepted
accepted_on: 2026-12-13
enforced_in:
  - tools/plugin-ci/src/plugin_ci/commands/manifests.py
  - tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py
  - tools/plugin-ci/tests/test_sync_plugins.py
  - tools/plugin-ci/tests/test_plugin_mirrors.py
---

# ADR-0017: Author each plugin description once and derive the harness manifest descriptions

## Relates to

- Extends [ADR-0016](0016-derive-harness-manifest-versions.md) (Adds the description to the fields that plugin sync derives.)

## Decision

### The lens

#### Given

Every manifest of a plugin carries the same description.
Plugin sync already derives the version in the Claude and Codex manifests, but a new skill still needs the same description edit in each one.

#### We prefer

The plugin-root `plugin.json` as the only authored description.
Plugin sync writes it into `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` alongside the version.
Over authoring the same description in every manifest.

#### Because

A feature PR then leaves the derived manifests alone, and the descriptions cannot drift apart.
The main-branch publisher already regenerates and commits those files before tagging.

#### Unless

a harness needs a description that differs from the plugin's own

## Consequences

### Pros

- Adding a skill to a plugin changes one manifest.
- A reviewer sees each description change once.

### Cons

- Main briefly holds stale derived descriptions between a merge and successful publication.
- A description edited by hand in a derived manifest is overwritten by the next sync.
