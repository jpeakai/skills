---
type: Architecture Decision
schemaVersion: 2
title: "Voice is opt-in and layered, not a fork"
description: "The voice file changes register only, and loads only on request"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/voice.md
---

# GDADR-002: Voice is opt-in and layered, not a fork

## Decision

### The lens

#### Given

The maintainer wants docs optionally in their personal voice, but the researched lens discipline must hold either way.
Duplicating the style principles into a "voice edition" would drift.

#### We prefer

Loading `resources/voice.md` only on the `voice` flag, for register and signature moves only, over a separate voice edition.
`lenses.md` always applies.

#### Because

New style guidance goes in `lenses.md` if it's about *what good docs do*.
It goes in `voice.md` only if it's about *how this maintainer sounds*.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- There is one source of truth for structure.
- The voice file stays small and personal.
- Default output is brand-agnostic researched style.

### Cons

- A voice pass loads two files.
