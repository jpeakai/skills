---
type: Architecture Decision
title: "GLOSSARY.md has a preferred shape, carried as a template"
description: "The preferred glossary shape ships as a template file"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/glossary_template.md
---

# ADR-14: GLOSSARY.md has a preferred shape, carried as a template

## Relates to

- Extends [ADR-6](0006-glossary-is-required-and-wired.md).

## Context

ADR-6 made GLOSSARY.md required but said nothing about what one looks like.
So init had no shape to write, and audit could only check existence.
The maintainer settled a shape in another repo.
It has a four-line intro, a relationship diagram with every term as a node, and one alphabetical H2 per Title Case term.

## Decision

Carry that shape as `resources/glossary_template.md`, de-branded, with six seed terms every repo has (Agent, Decision Record, Dialect, Generated File, Maintainer, Requirement).
It is a rung-3 dialect line (ADR-2); audit judges structure only (ADR-1): intro rules, diagram presence, H2-to-node parity, order.

## Consequences

Init writes a GLOSSARY.md that is already wired to its currency rule; audits gain structural glossary findings without reading a definition.

## Lens

Same as ADR-8: when the skill prefers a shape, ship the shape as a file.
