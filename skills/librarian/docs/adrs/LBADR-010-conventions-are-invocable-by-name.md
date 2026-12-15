---
type: Architecture Decision
schemaVersion: 2
title: "A convention is invocable by name, or it is only advice"
description: "A named convention ships as its own loadable resource"
tags: [librarian]
status: accepted
accepted_on: 2026-08-30
enforced_in:
  - skills/librarian/SKILL.md
---

# LBADR-010: A convention is invocable by name, or it is only advice

## Decision

### The lens

#### Given

LBADR-009 landed the *general* machine-readable pattern in `structured_siblings.md`: two arrangements, adoption triggers, output shape.
But the concrete convention that motivated it survived only as a shape sketch inside that general prose.
That convention authors records as YAML and generates an OKF-conformant bundle with a record schema, typed relations and a derived graph.

The failure mode was immediate and observable.
An agent could read the general resource and still not know which fields a record carries.
Nor would it know which relations are legal, or what a finding against the convention looks like.
Generalising a convention had erased the convention.

#### We prefer

Every convention the skill can be *asked for* shipping as its own resource, over a sketch inside general prose.
That resource carries four things a shelving plan needs:

- the layout
- the finding table (finding → smell → operation → severity)
- the migration operation with its loss-free invariants
- a verification gate

It is selectable by name as an argument (`index <convention> <path>`), declarable as a dialect line, and detectable as an observed dialect.
That makes it rung 1 or 2 evidence, displacing the generic template rather than competing with it.
The general resource keeps the *choice* between arrangements and links down to each named instance.
It never holds the instance's detail.
Conventions for decision records are named in the `adr` skill, never here (LBADR-024).

#### Because

A convention the skill cannot be *invoked with by name* is documentation, not doctrine.
When distilling a worked example into the skill, ask two questions.
What would an agent need to file a finding against it, and to migrate a repo to it?
If the answer is not in one loadable file, the distillation is incomplete, no matter how well the general principle reads.

#### Unless

The convention has no observable trigger; then naming it is just fashion (the mirror of LBADR-007's discipline).

## Consequences

### Pros

- Adding a convention is a known-shape task rather than an essay.
- Audits of a repo that follows one judge it against its own rules instead of the generic ADR template.

### Cons

- The cost is one resource per convention.
