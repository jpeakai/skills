---
type: Architecture Decision
title: "Voice is opt-in and layered, not a fork"
description: "The voice file changes register only, and loads only on request"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/voice.md
---

# ADR-2: Voice is opt-in and layered, not a fork

## Context

The maintainer wants docs optionally in his personal voice, but the researched lens discipline must hold either way.
Duplicating the style principles into a "voice edition" would drift.

## Decision

`resources/voice.md` is loaded only on the `voice` flag and changes register/signature moves only; `lenses.md` always applies.

## Consequences

There is one source of truth for structure.
The voice file stays small and personal, and default output is brand-agnostic researched style.

## Lens

New style guidance goes in `lenses.md` if it's about *what good docs do*, in `voice.md` only if it's about *how this maintainer sounds*.
