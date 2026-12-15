---
type: Architecture Decision
schemaVersion: 2
title: "GLOSSARY.md has a preferred shape, carried as a template"
description: "The preferred glossary shape ships as a template file"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/glossary_template.md
---

# LBADR-014: GLOSSARY.md has a preferred shape, carried as a template

## Relates to

- Extends [LBADR-006](LBADR-006-glossary-is-required-and-wired.md).

## Decision

### The lens

#### Given

LBADR-006 made GLOSSARY.md required but said nothing about what one looks like.
So init had no shape to write, and audit could only check existence.
The maintainer settled a shape in another repo.
It has a four-line intro, a relationship diagram with every term as a node, and one alphabetical H2 per Title Case term.

#### We prefer

Carrying that shape as `resources/glossary_template.md`, over describing it in prose.
It is de-branded, with six seed terms every repo has (Agent, Decision Record, Dialect, Generated File, Maintainer, Requirement).
Audit judges structure only (LBADR-001): intro rules, diagram presence, H2-to-node parity, order.

#### Because

When the skill prefers a shape, ship the shape as a file.

#### Unless

The repo declares or consistently uses another shape, because this is a rung-3 dialect line (LBADR-002).

## Consequences

### Pros

- Init writes a GLOSSARY.md that is already wired to its currency rule.
- Audits gain structural glossary findings without reading a definition.

### Cons

- The relationship diagram has to be kept in step with every term added.
