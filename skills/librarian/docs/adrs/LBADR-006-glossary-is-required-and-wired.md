---
type: Architecture Decision
schemaVersion: 2
title: "GLOSSARY.md is required in a template shape, and its currency obligation lives in AGENTS.md wiring"
description: "The glossary ships as a template, and the agent file carries the duty to keep it current"
tags: [librarian]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/librarian/SKILL.md
  - skills/librarian/resources/glossary_template.md
---

# LBADR-006: GLOSSARY.md is required in a template shape, and its currency obligation lives in AGENTS.md wiring

## Decision

### The lens

#### Given

The maintainer treats the project's domain vocabulary as a **ubiquitous language** shared between developer and agent.
Naming in code, docs, and conversation must converge on one canonical term per concept.
The vocabulary must not silently grow outside the shared reference.
But "is this glossary up to date?" is a content-freshness question: exactly what LBADR-001 forbids the librarian from judging.

#### We prefer

GLOSSARY.md in the required document set in every flavour, with its *structural* contract enforced, over judging whether it is fresh:

- the file exists
- AGENTS.md carries both standing instructions: use canonical terms for naming, and add new domain terms in the same change that introduces them
- terms defined ad hoc elsewhere are consolidated (smell P7: home and uniqueness are placement questions)

Its preferred shape ships as `resources/glossary_template.md`, over describing it in prose.
The shape has a four-line intro, a relationship diagram with every term as a node, and one alphabetical H2 per Title Case term.
It is de-branded, with six seed terms every repo has (Agent, Decision Record, Dialect, Generated File, Maintainer, Requirement).
Audit judges structure only: intro rules, diagram presence, H2-to-node parity, order.
Whether a definition is accurate or the glossary is complete stays out of scope.

#### Because

The AGENTS.md wiring makes *every future agent session* the currency mechanism.
When a document's value depends on staying current, the librarian's job is to install the *obligation*, never the *content*.
The obligation is the cross-link and the standing instruction in the agent file.
Enforce wiring, not freshness.
When the skill prefers a shape, ship the shape as a file.

#### Unless

The repo declares or consistently uses another glossary shape; the shape is a rung-3 dialect line (LBADR-002), so theirs stands.

## Consequences

### Pros

- The audit can guarantee the shared-language contract is wired without reading a single definition.
- Init writes a GLOSSARY.md that is already wired to its currency rule.

### Cons

- Drift detection on glossary content belongs to content-quality tooling.
- The relationship diagram has to be kept in step with every term added.
