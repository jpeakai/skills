---
type: Architecture Decision
schemaVersion: 2
title: "The ADR surface's internals move to the `adr` skill, and the librarian keeps presence and a pointer"
description: "The librarian keeps only presence and a pointer for decision records"
tags: [librarian]
status: accepted
accepted_on: 2026-10-24
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/baseline.md
---

# LBADR-024: The ADR surface's internals move to the `adr` skill, and the librarian keeps presence and a pointer

## Relates to

- Relates to [LBADR-001](LBADR-001-judge-location-never-content.md), [LBADR-010](LBADR-010-conventions-are-invocable-by-name.md) and [LBADR-018](LBADR-018-init-writes-only-missing-core.md), which name the `adr` skill only as a pointer.
- The `adr` skill's log holds the decisions about decision records.

## Decision

### The lens

#### Given

The librarian owns placement, but decision records grew into a subsystem of their own.
That subsystem is a record template, a schema and relation vocabulary, a generator with a viewer, layout migration, and decision theory.
Every docs-organisation task paid for it in the description and in resources it never loaded.
And nobody could ask "is this repo's ADR surface compliant?" on its own.

#### We prefer

Moving the ADR internals to the `adr` skill, over keeping them in the librarian.
The ADR resources, the generator, its templates, the golden bundle and the okf-yaml eval move with `git mv`.
The librarian keeps the ADR surface in the required set as a presence check, plus the AGENTS.md link.
A missing surface is a 🔴 finding whose operation is `/adr setup`.
Compliance is one 🟣 line pointing at `/adr audit`.

Naming the adr skill is allowed.
Reading its files is not, so LBADR-001's self-containment stands.

#### Because

When a document in the required set grows its own lifecycle (setup, migration, a generator, compliance), give it its own skill.
Keep only presence and the link here.
Pointing at a sibling by name is fine; loading its files is not.

#### Unless

The document has no lifecycle of its own; then its rules stay in the librarian.

## Consequences

### Pros

- The librarian's scripts are TypeScript only, so its `ci` no longer needs `uv`.
- Decisions about decision records live in one log, the `adr` skill's.

### Cons

- Init writes four core documents, not five, and points at `/adr setup` for the fifth.
- Index refuses `okf-yaml` with a pointer.
