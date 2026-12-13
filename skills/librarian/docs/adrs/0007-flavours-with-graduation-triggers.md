---
type: Architecture Decision
title: "Flavours are named presets; growth is handled by graduation triggers, not bigger defaults"
description: "Three named presets, grown by observable triggers"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/resources/flavours.md
---

# ADR-7: Flavours are named presets; growth is handled by graduation triggers, not bigger defaults

## Context

The maintainer initialises projects of very different use case, scale, complexity, and rigour.
The maintainer wants two things:
- a deliberate starting layout per case rather than one-size-fits-all
- to know *when* a growing project should adopt scale-up elements

A single baseline can't serve both a prototype and a regulated platform.
Sized for the large case, it inflicts premature taxonomy (smell M9).
Sized for the small case, it under-serves rigour.

## Decision

Three named flavours (minimal / standard / rigorous) live in `resources/flavours.md`, each a coherent bundle across every layout dimension.
All share the non-negotiable core set (README, CONTRIBUTING, CLAUDE.md-role, ADR surface, GLOSSARY.md + cross-links).
Init records the flavour in CONVENTIONS.md, where it becomes declared dialect.
Each scale-up element carries an observable graduation trigger.

Audit compares observed scale against the declared flavour and emits a Graduation section.
Its 🟣 recommendations are applied only on acceptance, never findings (ADR-2).
Downscaling recommendations are equally legitimate.

## Consequences

Two repos on different flavours are both fully compliant; growth pressure surfaces as explicit, dated recommendations instead of silent drift or premature structure.

## Lens

Size structure to the project, not the textbook.
A flavour sets the starting shape, and an observable trigger justifies each escalation.
No element is ever introduced "because bigger projects have it", only because its trigger fired.
