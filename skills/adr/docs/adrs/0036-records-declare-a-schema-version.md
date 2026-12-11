---
type: Architecture Decision
schemaVersion: 1
title: "Records and templates declare a schema version, and every schema change is a major version"
description: "A schemaVersion in the Markdown Frontmatter lets ADR Validate find stale templates and records"
tags: [adr]
status: proposed
accepted_on:
provenance: "Maintainer review of PR #135, 2026-12-11; awaiting the Maintainer's acceptance"
enforced_in:
  - skills/adr/scripts/adr_validate.py
  - skills/adr/resources/adr_template.md
  - skills/adr/resources/SCHEMA_TEMPLATE_CHANGELOG.md
---

# ADR-36: Records and templates declare a schema version, and every schema change is a major version

## Relates to

- Extends [ADR-27-define-an-accepted-argument](0027-define-an-accepted-argument.md): a `schemaVersion` line is not part of a record's argument.

## Decision

### The lens

#### Given

The skill carries the record template, and each surface keeps a copy-paste `TEMPLATE.md` of it.
Records are written from the surface's copy, so a template change leaves the copy and its records behind.
Nothing tells a reader which shape a record follows.

#### We prefer

A `schemaVersion` in the Markdown Frontmatter of every record and every `TEMPLATE.md`, over an undeclared shape:

- The schema starts at version 1, and every change to it is the next whole version.
- ADR Validate warns when a surface's `TEMPLATE.md` is behind the skill's template, and when a record is behind its `TEMPLATE.md`.
- `SCHEMA_TEMPLATE_CHANGELOG.md` lists every version and the steps that upgrade a record to it.
- `/adr migrate schema` applies those steps one version at a time.
- Changing `schemaVersion` is never an edit to an accepted record's argument.

#### Because

A declared version turns "is this record current?" into a comparison a script can make.
Upgrade steps written once in the changelog apply the same way to every record.

#### Unless

The record shape stops changing, or a repo declares its own shape and opts out of the skill's template.

## Consequences

### Pros

- Stale templates and records are found, not guessed.

### Cons

- Every log without a versioned `TEMPLATE.md` shows a stale-template warning until it migrates.
