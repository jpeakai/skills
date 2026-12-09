---
type: Architecture Decision
title: "the okf-yaml bundle always ships a viewer, and it is self-contained"
description: "the okf-yaml bundle always ships a viewer, and it is self-contained"
tags: [adr]
status: "accepted"
accepted_on: 2026-09-01
provenance: "2026-09-01, user instruction; carried verbatim from the librarian skill by librarian ADR-24"
---

# ADR-12: the okf-yaml bundle always ships a viewer, and it is self-contained

- **Status:** Accepted (2026-09-01, user instruction)

## Context

The bundle emitted `graph.json` (a Cytoscape payload) and `graph.md`.
The fenced `cytoscape` block in `graph.md` only renders inside a companion HTML pipeline the skill does not own.
So the typed relation graph, the whole point of ADR-10's convention, had no reader in a plain checkout.
A graph nobody can see is a graph nobody checks.
One-way edges, orphaned records and mis-grouped decisions all survive review, because reviewing them means reading JSON.
The maintainer supplied a working viewer from a real corpus rather than a specification.

## Decision

Generate `graph.html` **unconditionally**, as one self-contained file.
It holds three inlined data blocks (elements, every record's rendered markdown, design tokens) and two CDN scripts.
It shows a graceful message when the network is absent.
The layout is a deterministic shelf-pack computed from sorted record ids, not a force layout, so the committed file does not redraw on every rebuild.
Tokens come from an optional repo-supplied `tokens.json`, falling back to defaults carried in the generator, so a missing brandpack cannot break the page.

## Consequences

Every bundle grows one large generated file whose diff is dominated by inlined JSON; compact separators keep that as small as it can be.
The viewer's absence is now a 🔴 finding, and the verification gate checks the data blocks are inlined.
A record whose prose contains `</script>` would have closed the tag and spilled into the document.
So the generator escapes `</` before embedding.
The defect was found while writing the test, not in review.

## Lens

When a convention derives a machine-readable artifact, ship the thing that makes it *legible to a human* in the same breath.
Generate it unconditionally.
An opt-in viewer is one nobody enables, which returns the derived data to the unchecked state it was created to escape.
Prefer a deterministic rendering over a prettier non-deterministic one: a generated file that changes on every rebuild stops being reviewable, and review is the point.
