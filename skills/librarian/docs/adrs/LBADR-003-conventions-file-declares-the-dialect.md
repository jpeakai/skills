---
type: Architecture Decision
schemaVersion: 2
title: "Docs/CONVENTIONS.md is the declared-dialect surface, and init describes rather than prescribes"
description: "Init writes docs/CONVENTIONS.md by describing what the repo already does"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/conventions_template.md
---

# LBADR-003: Docs/CONVENTIONS.md is the declared-dialect surface, and init describes rather than prescribes

## Decision

### The lens

#### Given

No standard docs-conventions filename exists in the wild.
The role is filled piecemeal by `.adr-dir` (tiny pointer), GitLab's docs-about-docs directory (human meta-doc), and site-generator navs (machine manifests).
The maintainer wants one file the root AGENTS.md can reference so agents learn the local dialect before filing anything.

#### We prefer

`docs/CONVENTIONS.md` as this skill's convention, over a schema or a machine manifest.
It is free-form markdown (AGENTS.md philosophy, no schema).
It holds Dialect lines, a path→charter→audience Layout map, naming rules, and greppable pointers.

Init mode generates it by *describing observed practice*, over prescribing one.
It marks baseline-defaulted lines for veto, and wires the root AGENTS.md reference in the same change.

#### Because

When the skill needs a repo to declare something, the declaration is markdown a human can edit and veto.
It is generated from what the repo already does.
It is never a schema, and never a prescription written before observation.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- The layout map becomes the misplacement oracle for all future audits.

### Cons

- The evidence file honestly records that this is a defined convention composing precedents, not an adopted industry standard.
