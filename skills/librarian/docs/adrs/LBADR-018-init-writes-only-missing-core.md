---
type: Architecture Decision
schemaVersion: 2
title: "Init writes the missing core set, never anything else"
description: "Init writes missing core documents and their links, nothing else"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/SKILL.md
---

# LBADR-018: Init writes the missing core set, never anything else

## Decision

### The lens

#### Given

Each core document comes with "init writes it when missing", so a fixed file count goes false whenever the core set grows.

#### We prefer

Init writing only missing core documents and the reference lines that wire them, over a fixed count of files.
The core documents are CONVENTIONS.md, the AGENTS.md + CLAUDE.md pair, GLOSSARY.md and CODING_STANDARDS.md.
A missing ADR surface is pointed at `/adr setup`, never written here (LBADR-024).
An existing document is never rewritten by init.
Misplaced content inside one is an apply-mode extract.

#### Because

When a decision widens a mode's write set, restate the mode's whole contract in the same change.
A scope rule left behind becomes a contradiction.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Init's write set is enumerable from the required set.

### Cons

- Adding a required document adds an init write in the same change.
