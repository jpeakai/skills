---
type: Architecture Decision
schemaVersion: 2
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

## Decision

### The lens

#### Given

Every pattern was distilled from named, project-specific tools.
The `agnostic_examples.md` rule forbids project nouns leaking into skills and rules.

#### We prefer

Generalising every example, over keeping names from the source tools.
Examples use generic command names, `<pack>/<name>` stencil ids, placeholder hex codes, and `tool` or `app`.

#### Because

A distilled example is renamed to the *role* ("a per-slice workflow", "the gate CLI"), never the instance.
If a reader can tell which project it came from, it isn't distilled yet.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- The skeletons read like OSS docs and transfer to any repo.

### Cons

- Each example has to be renamed by hand when it is distilled.
