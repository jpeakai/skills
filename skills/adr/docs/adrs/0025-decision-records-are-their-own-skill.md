---
type: Architecture Decision
title: "decision records are their own skill"
description: "decision records are their own skill"
tags: [adr]
status: "accepted, the counterpart of librarian ADR-24"
accepted_on: 2026-10-24
provenance: "2026-10-24, user instruction, issue #27"
---

# ADR-25: decision records are their own skill

- **Status:** Accepted (2026-10-24, user instruction, issue #27); the counterpart of librarian ADR-24.

## Context

The librarian owns placement, but ADRs had grown a template, a schema, a relation vocabulary, a generator with a viewer, layout migration and decision theory.
Every docs-organisation task loaded that weight, and nobody could ask whether an ADR surface was compliant on its own.

## Decision

This skill owns the inside of the ADR surface: setup, migrate, render and audit.
The files moved with `git mv`, and the librarian's decision records about them moved here verbatim, below.
The librarian keeps only presence and the AGENTS.md link, and points here by name.

## Consequences

The librarian is TypeScript only; this skill is Python only.
Two skills now name the ADR surface, so their boundary is a rule: placement there, contents here.

## Lens

If a question is about where the surface lives or whether it is linked, it is the librarian's.
If it is about anything inside it, it is this skill's.
