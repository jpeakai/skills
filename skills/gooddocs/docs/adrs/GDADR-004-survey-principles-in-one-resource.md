---
type: Architecture Decision
schemaVersion: 2
title: "Survey-derived principles live in one lazy resource"
description: "SKILL.md holds operations; lenses.md holds the taxonomy and survey"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/lenses.md
---

# GDADR-004: Survey-derived principles live in one lazy resource

## Decision

### The lens

#### Given

The 23-project survey and lens taxonomy are reference material.
Inlining them in SKILL.md would bloat the always-loaded surface past the point an agent reads it.

#### We prefer

Keeping operations in SKILL.md, and the taxonomy, principles and survey in `lenses.md`, over inlining them all.
`lenses.md` is loaded on first use.

#### Because

SKILL.md carries *how to operate*.
Anything an agent consults rather than executes goes to `resources/`.

#### Unless

An agent executes the material rather than consulting it.

## Consequences

### Pros

- SKILL.md stays under two screens.
- Principles are citable by number ("principle 3: negative space").

### Cons

- The first use of a principle costs an extra file read.
