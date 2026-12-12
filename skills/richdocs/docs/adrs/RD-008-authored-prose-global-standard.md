---
type: Architecture Decision
schemaVersion: 2
title: authored prose follows a global-audience standard; rendered content stays verbatim
description: The prose standard binds what the skill writes, never what it renders
tags: [documentation]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/resources/prose-style.md
  - skills/richdocs/SKILL.md
---

# RD-008: authored prose follows a global-audience standard; rendered content stays verbatim

## Relates to

- [RD-001](RD-001-companion-not-replacement.md) (the user's Markdown is canonical).

## Decision

### The lens

#### Given

The skill authors prose: showcase copy, UI and error strings, its own docs, and a discovery doc it is explicitly asked to upgrade.
It also renders the user's canonical Markdown (RD-001).

#### We prefer

`resources/prose-style.md` holds the standard for prose this skill authors: no em-dash, Australian English, short coherent clauses, ESL and translator readability, inclusive language, standardised vocabulary.
Faithfully rendered content is never rewritten to satisfy a style rule.
ESL and translator readability is an evaluable check (proxy metrics or a round-trip translation), not an adjective.
Detection is tooling-agnostic: the file names what to find, never which command.
Over applying the style rules to rendered user content.

#### Because

Separate the prose you author from the prose you render; apply the standard to the former, preserve the latter verbatim.
When enforcing a prose rule, describe the target, not the tool.

#### Unless

The user explicitly asks for their own Markdown to be upgraded, which makes it authored prose.

## Consequences

### Pros

- The user's Markdown is never silently corrected.

### Cons

- SKILL.md carries one cross-cutting convention and a resources row.
