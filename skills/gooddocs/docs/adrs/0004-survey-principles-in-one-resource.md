---
type: Architecture Decision
title: "Survey-derived principles live in one lazy resource"
description: "SKILL.md holds operations; lenses.md holds the taxonomy and survey"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/lenses.md
---

# ADR-4: Survey-derived principles live in one lazy resource

## Context

The 23-project survey and lens taxonomy are reference material; inlining them in SKILL.md would bloat the always-loaded surface past the point an agent reads it.

## Decision

SKILL.md keeps operations; `lenses.md` keeps the taxonomy, principles, and survey, loaded on first use.

## Consequences

SKILL.md stays under two screens; principles are citable by number ("principle 3: negative space").

## Lens

SKILL.md carries *how to operate*; anything an agent consults rather than executes goes to `resources/`.
