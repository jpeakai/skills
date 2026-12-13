---
type: Architecture Decision
schemaVersion: 2
title: Support Kiro through Agent Plugins manifests and kiro-conf hook wiring
description: Kiro installs packs as powers and takes its hook from workspace configuration
tags: [harness]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - plugins/jpai-essentials/plugin.json
  - plugins/jpai-delivery/plugin.json
  - tools/plugin-ci/src/plugin_ci/commands/validate_plugins.py
  - hooks/tool_coach.py
  - kiro-conf/
  - Makefile
generated: { by: human:maintainer, at: 2026-12-06T00:00:00Z }
---

# ADR-0010: Support Kiro through Agent Plugins manifests and kiro-conf hook wiring

## Decision

### The lens

#### Given

Kiro installs a directory as a power only when an Agent Plugins plugin.json sits at its root.
A power carries skills but no hooks, and a Kiro PreToolUse command denies by exiting non-zero rather than by a JSON decision.

#### We prefer

A third manifest at each pack root plus a harness flag on the shared hook, wired from kiro-conf/.
Over a separate Kiro pack tree or a forked hook script.

#### Because

The existing mirror stays the single source of skills, and one hook implementation keeps one set of rules.
The validator keeps all three manifests on one name and version.

#### Unless

Kiro powers gain hook support, which would move the wiring from kiro-conf/ into the packs

## Consequences

### Pros

- Both packs install with kiro-cli powers install without a new generated tree.
- The coaching rules stay identical across Claude Code, Codex and Kiro.

### Cons

- Kiro users run make kiro-setup separately to get the hook.
- The hook command assumes Kiro runs it from the workspace root.
