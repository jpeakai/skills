---
type: Architecture Decision
title: "Docs/CONVENTIONS.md is the declared-dialect surface, and init describes rather than prescribes"
description: "Init writes docs/CONVENTIONS.md by describing what the repo already does"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/conventions_template.md
---

# ADR-3: Docs/CONVENTIONS.md is the declared-dialect surface, and init describes rather than prescribes

## Context

No standard docs-conventions filename exists in the wild.
The role is filled piecemeal by `.adr-dir` (tiny pointer), GitLab's docs-about-docs directory (human meta-doc), and site-generator navs (machine manifests).
The maintainer wants one file the root CLAUDE.md can reference so agents learn the local dialect before filing anything.

## Decision

Adopt `docs/CONVENTIONS.md` as this skill's convention: free-form markdown (AGENTS.md philosophy, no schema) holding Dialect lines, a path→charter→audience Layout map, naming rules, and greppable pointers.
Init mode generates it by *describing observed practice*, marking baseline-defaulted lines for veto, and wires the root CLAUDE.md reference in the same change.

## Consequences

The layout map becomes the misplacement oracle for all future audits.
The evidence file honestly records that this is a defined convention composing precedents, not an adopted industry standard.

## Lens

When the skill needs a repo to declare something, the declaration is markdown a human can edit and veto.
It is generated from what the repo already does.
It is never a schema, and never a prescription written before observation.
