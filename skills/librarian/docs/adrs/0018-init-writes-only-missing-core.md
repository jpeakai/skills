---
type: Architecture Decision
title: "Init writes the missing core set, never anything else"
description: "Init writes missing core documents and their links, nothing else"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/SKILL.md
---

# ADR-18: Init writes the missing core set, never anything else

## Relates to

- Supersedes the "init creates exactly one file plus one reference line" rule, which [ADR-13](0013-agents-file-is-canonical.md), [ADR-14](0014-glossary-shape-is-a-template.md), [ADR-15](0015-coding-standards-is-required.md) and [ADR-17](superseded/0017-every-layout-carries-its-template.md) made false.

## Context

Each new core document came with "init writes it when missing", so the old one-file rule silently contradicted four later decisions.

## Decision

Init writes only missing core documents and the reference lines that wire them.
The core documents are CONVENTIONS.md, the AGENTS.md + CLAUDE.md pair, GLOSSARY.md, CODING_STANDARDS.md, and the ADR surface with its template.
An existing document is never rewritten by init; misplaced content inside one is an apply-mode extract.

## Consequences

Init's write set is enumerable from the required set, so adding a required document adds an init write in the same change.

## Lens

When a decision widens a mode's write set, restate the mode's whole contract in the same change.
A scope rule left behind becomes a contradiction.
