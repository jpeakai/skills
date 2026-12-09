---
type: Architecture Decision
title: "the ADR template is metadata, the decision lens, and consequences"
description: "the ADR template is metadata, the decision lens, and consequences"
tags: [adr]
status: "accepted, supersedes the record shape described in ADR-8 and the fields fixed in ADR-10/11"
accepted_on: 2026-10-05
provenance: "2026-10-05, user instruction; carried verbatim from the librarian skill by librarian ADR-24"
---

# ADR-16: the ADR template is metadata, the decision lens, and consequences

- **Status:** Accepted (2026-10-05, user instruction); supersedes the record shape described in ADR-8 and the fields fixed in ADR-10/11.

## Context

The template carried a summary `Lens` blockquote, a Problem section (Symptom / Pain point) and an `In practice` list.
The maintainer ruled all three invented.
Given / We prefer / Because / Unless *is* the decision lens.
Problem restates Given, and In practice is noise.
The template also mandated an em-dash and an interpunct while its own filling rule banned both.

## Decision

`adr_template.md` is a metadata table, `## Decision` with H4 Given / We prefer / Because / Unless, then `## Consequences`, in plain punctuation.
Three changes follow:
- the okf-yaml schema drops `lens`, `problem` and `decision.in_practice`
- `record.md.j2` renders the lens as H4 headings
- the example bundle and eval fixture are regenerated

## Consequences

Existing okf-yaml records carrying the removed keys now fail validation (`additionalProperties: false`); migrating them is deleting three keys, never rewording.

## Lens

A template field must earn its place by carrying information no other field carries.
A field that restates another, or that agents added because a template had a slot for it, is removed.
