---
type: Architecture Decision
title: "The ADR surface's internals move to the `adr` skill, and the librarian keeps presence and a pointer"
description: "The librarian keeps only presence and a pointer for decision records"
tags: [librarian]
status: accepted
accepted_on: 2026-10-24
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/baseline.md
---

# ADR-24: The ADR surface's internals move to the `adr` skill, and the librarian keeps presence and a pointer

## Relates to

- Supersedes [ADR-8](superseded/0008-preferred-adr-format-is-a-template.md), [ADR-11](superseded/0011-convention-ships-its-artifacts.md), [ADR-12](superseded/0012-okf-yaml-bundle-ships-viewer.md), [ADR-16](superseded/0016-adr-template-metadata-lens-consequences.md), [ADR-17](superseded/0017-every-layout-carries-its-template.md) and [ADR-23](superseded/0023-one-sentence-per-generated-line.md) in this skill, and [ADR-10](0010-conventions-are-invocable-by-name.md) where it applies to decision records.
- The `adr` skill's log carries them forward.
- Amends [ADR-1](0001-judge-location-never-content.md) (the adr skill may be named as a pointer) and [ADR-18](0018-init-writes-only-missing-core.md) (init no longer writes the ADR surface).

## Context

The librarian owns placement, but decision records grew into a subsystem of their own.
That subsystem is a record template, a schema and relation vocabulary, a generator with a viewer, layout migration, and decision theory.
Every docs-organisation task paid for it in the description and in resources it never loaded.
And nobody could ask "is this repo's ADR surface compliant?" on its own.

## Decision

The ADR resources, the generator, its templates, the golden bundle and the okf-yaml eval move to the `adr` skill with `git mv`.
The librarian keeps the ADR surface in the required set as a presence check, plus the AGENTS.md link.
A missing surface is a 🔴 finding whose operation is `/adr setup`; compliance is one 🟣 line pointing at `/adr audit`.
Naming the adr skill is allowed; reading its files is not, so ADR-1's self-containment stands.

## Consequences

The librarian's scripts are TypeScript only, so its `ci` no longer needs `uv`.
Init writes four core documents, not five, and points at `/adr setup` for the fifth.
Index refuses `okf-yaml` with a pointer.
The superseded records moved verbatim to the adr skill's log, and each id here keeps a one-line stub so citations still resolve.

## Lens

When a document in the required set grows its own lifecycle (setup, migration, a generator, compliance), give it its own skill.
Keep only presence and the link here.
Pointing at a sibling by name is fine; loading its files is not.
