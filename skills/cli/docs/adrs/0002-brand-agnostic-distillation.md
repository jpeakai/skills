---
type: Architecture Decision
title: "Brand-agnostic distillation"
description: "Name every example by its role, never by the project it came from"
tags: [cli]
status: accepted
accepted_on:
enforced_in:
  - skills/cli/SKILL.md
  - skills/cli/resources/
---

# ADR-0002: Brand-agnostic distillation

## Context

Every pattern was distilled from named, project-specific tools.
The `agnostic_examples.md` rule forbids project nouns leaking into skills/rules.

## Decision

Generalise every example: generic command names, `<pack>/<name>` stencil ids, placeholder hex codes, `tool`/`app` rather than real names.

## Consequences

The skeletons read like OSS docs and transfer to any repo.

## Lens

When distilling from a real implementation, rename to the *role* ("a per-slice workflow", "the gate CLI"), never the instance.
If a reader can tell which project it came from, it isn't distilled yet.
