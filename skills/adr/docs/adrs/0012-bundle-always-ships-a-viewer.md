---
type: Architecture Decision
title: "The okf-yaml bundle always ships a viewer, and it is self-contained"
description: "Generate a self-contained graph.html for every okf-yaml bundle"
tags: [adr]
status: accepted
accepted_on: 2026-09-01
provenance: "Maintainer instruction, 2026-09-01; carried from the librarian when Decision Records became their own skill (ADR-25-decision-records-are-their-own-skill); reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/scripts/okf_render.py
  - skills/adr/scripts/templates/
---

# ADR-12: The okf-yaml bundle always ships a viewer, and it is self-contained

## Decision

### The lens

#### Given

The bundle emitted `graph.json`, a Cytoscape payload, and `graph.md`.
The `cytoscape` block in `graph.md` renders only inside a companion HTML pipeline the skill does not own.
So the typed relation graph had no reader in a plain checkout.
One-way edges, orphaned records and mis-grouped decisions survive review when reviewing them means reading JSON.
The Maintainer supplied a working viewer from a real corpus.

#### We prefer

Generating `graph.html` unconditionally, as one self-contained file, over an opt-in viewer or a graph left as data.
It holds two CDN scripts and three inlined data blocks:

- elements
- every record's rendered Markdown
- design tokens

It shows a message when the network is absent.
The layout is a deterministic shelf-pack computed from sorted record ids, not a force layout.
Tokens come from an optional repo-supplied `tokens.json`, falling back to defaults carried in the generator.

#### Because

An opt-in viewer is one nobody enables, which returns the derived data to the unchecked state it was created to escape.
A Generated File that changes on every rebuild stops being reviewable, so a deterministic rendering beats a prettier one.

#### Unless

The host already gives the relation graph a legible, reviewable view.

## Consequences

### Pros

- The viewer's absence is a 🔴 finding, and the gate checks that its data blocks are inlined.
- Writing the test found that a record containing `</script>` would close the tag, so the generator escapes `</` before embedding.

### Cons

- Every bundle carries one large Generated File whose diff is dominated by inlined JSON; compact separators keep it small.
