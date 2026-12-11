---
type: Architecture Decision
schemaVersion: 1
title: "Records are named explicitly, and a Proposed record reviews itself against the glossary"
description: "Explicit prefix-number-slug names, and Terms of Art from GLOSSARY.md or CONCEPTS.md"
tags: [adr]
status: accepted
accepted_on: 2026-12-11
provenance: "Maintainer instruction in the review of PR #135, 2026-12-09; awaiting the Maintainer's acceptance"
enforced_in:
  - skills/adr/SKILL.md
  - skills/adr/resources/adr_template.md
  - skills/adr/scripts/adr_validate.py
---

# ADR-34: Records are named explicitly, and a Proposed record reviews itself against the glossary

## Decision

### The lens

#### Given

A shorthand id such as `ADR-8` says nothing about the decision, and the same number can mean different records in different logs.
Records written without the repo's glossary drift from its Ubiquitous Language, and an ambiguous stem word such as Frontmatter can mean more than one thing.

#### We prefer

Explicit names and a glossary self-review over bare ids and free vocabulary:

- The shorthand is `{prefix}-{NNN}`; the explicit name, preferred when referencing, is `{prefix}-{NNN}-{slug}` with a 3 to 6 word kebab-case slug.
- The number of digits follows the repo's local convention.
- Before proposing a record, an Agent reviews it against `GLOSSARY.md` or `CONCEPTS.md` when the repo has one.
- The review TitleCases every Term of Art, and qualifies ambiguous stem words, such as Markdown Frontmatter or MermaidJS Frontmatter.
- TitleCasing words forces them to look like Proper Nouns.
  This forces Humans and Agents to not treat these terms as the plain language definitions and are precise domain specific meanings being used.

#### Because

A reader can tell which decision a reference means without opening it.
Terms of Art used consistently let a reader, a search and an audit treat one word as one concept.

#### Unless

The repo's own conventions name records another way, which wins as its Dialect.

## Consequences

### Pros

- References carry their meaning, and a misnumbered reference is easier to spot.
- The audit can report a record name outside the explicit shape as a warning.

### Cons

- Explicit names are longer in prose, and renaming a slug touches every reference to it.
