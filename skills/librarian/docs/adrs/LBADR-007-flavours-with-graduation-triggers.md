---
type: Architecture Decision
schemaVersion: 2
title: "Flavours are named presets; growth is handled by graduation triggers, not bigger defaults"
description: "Three named presets, grown by observable triggers"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/resources/flavours.md
---

# LBADR-007: Flavours are named presets; growth is handled by graduation triggers, not bigger defaults

## Decision

### The lens

#### Given

The maintainer initialises projects of very different use case, scale, complexity, and rigour.
The maintainer wants two things:

- a deliberate starting layout per case rather than one-size-fits-all
- to know *when* a growing project should adopt scale-up elements

#### We prefer

Three named flavours (simple / standard / complex) with graduation triggers, over one bigger default.
They live in `resources/flavours.md`, each a coherent bundle across every layout dimension.
All share the non-negotiable core set (README, CONTRIBUTING, AGENTS.md, CODING_STANDARDS.md, ADR surface, GLOSSARY.md + cross-links).
Init records the flavour in CONVENTIONS.md, where it becomes declared dialect.

Each scale-up element carries an observable graduation trigger.
Audit compares observed scale against the declared flavour and emits a Graduation section.
Its Recommendation lines are applied only on acceptance, never findings (LBADR-002).
Downscaling recommendations are equally legitimate.

#### Because

A single baseline can't serve both a prototype and a regulated platform.
Sized for the large case, it inflicts premature taxonomy (smell M9).
Sized for the small case, it under-serves rigour.
Size structure to the project, not the textbook.
No element is ever introduced "because bigger projects have it".

#### Unless

An element's observable trigger fires, which justifies that escalation.

## Consequences

### Pros

- Two repos on different flavours are both fully compliant.
- Growth pressure surfaces as explicit, dated recommendations instead of silent drift or premature structure.

### Cons

- Every scale-up element needs an observable trigger defined for it.
