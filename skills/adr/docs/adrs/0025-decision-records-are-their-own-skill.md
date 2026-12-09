---
type: Architecture Decision
title: "Decision Records are their own skill"
description: "The adr skill owns the inside of the ADR surface; the librarian owns its placement"
tags: [adr]
status: accepted
accepted_on: 2026-10-24
provenance: "Maintainer instruction, 2026-10-24, issue #27; the counterpart of the librarian's record of the split; reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/SKILL.md
  - skills/librarian/SKILL.md
---

# ADR-25: Decision Records are their own skill

## Decision

### The lens

#### Given

The librarian owns placement, but ADRs had grown a template, a schema, a relation vocabulary, a generator with a viewer, layout migration and decision theory.
Every docs-organisation task loaded that weight, and nobody could ask whether an ADR surface was compliant on its own.

#### We prefer

A separate skill owning the inside of the ADR surface (setup, migrate, render and audit) over keeping Decision Records inside the librarian.
The files moved with `git mv`, and the librarian's Decision Records about them moved here.
The librarian keeps only presence and the `AGENTS.md` link, and points here by name.

#### Because

A question about where the surface lives or whether it is linked is the librarian's, and a question about anything inside it is this skill's.

#### Unless

The two concerns become one again, for example if placement and contents always change together.

## Consequences

### Pros

- A docs-organisation task no longer loads the ADR machinery.
- ADR compliance can be asked, and audited, on its own.

### Cons

- Two skills name the ADR surface, so their boundary is a rule: placement there, contents here.
- The librarian is TypeScript only and this skill is Python only, so they share no tooling.
