---
type: Architecture Decision
title: "AGENTS.md is the canonical agent file, and CLAUDE.md is only `@AGENTS.md`"
description: "AGENTS.md holds every instruction and CLAUDE.md only imports it"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/baseline.md
---

# ADR-13: AGENTS.md is the canonical agent file, and CLAUDE.md is only `@AGENTS.md`

## Relates to

- Supersedes the agent-file wording of [ADR-3](0003-conventions-file-declares-the-dialect.md), [ADR-6](0006-glossary-is-required-and-wired.md) and [ADR-7](0007-flavours-with-graduation-triggers.md), which said "CLAUDE.md" for the role.

## Context

The skill treated `CLAUDE.md` and `AGENTS.md` as interchangeable surfaces for one role, accepting a symlink or an import line followed by harness-specific extras.
That left three compliant shapes, so every repo could drift differently, and harness-specific extras grew a second home for instructions.

## Decision

`AGENTS.md` holds every agent instruction.
Each `AGENTS.md` has a sibling `CLAUDE.md` whose entire content is the single line `@AGENTS.md`, because Claude Code does not read `AGENTS.md` natively.
A symlink, extras after the import, or a `CLAUDE.md` with no `AGENTS.md` is smell M3.
Apply moves the content into `AGENTS.md` with `git mv` and writes the stub.

## Consequences

Cross-links, the required set and the flavour table now name `AGENTS.md`.
This skill's own maintainer file keeps its `CLAUDE.md` name, which is a skill-repo convention, not the audited role.

## Lens

One agent file, one shape: the harness-specific file is an import, never a second place to write instructions.
