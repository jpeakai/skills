---
type: Architecture Decision
title: "A convention is invocable by name, or it is only advice"
description: "A named convention ships as its own loadable resource"
tags: [librarian]
status: accepted
accepted_on: 2026-08-30
enforced_in:
  - skills/librarian/SKILL.md
---

# ADR-10: A convention is invocable by name, or it is only advice

## Context

ADR-9 landed the *general* machine-readable pattern in `structured_siblings.md`: two arrangements, adoption triggers, output shape.
But the concrete convention that motivated it survived only as a shape sketch inside that general prose.
That convention authors records as YAML and generates an OKF-conformant bundle with a record schema, typed relations and a derived graph.
The failure mode was immediate and observable.

An agent could read the general resource and still not know which fields a record carries.
Nor would it know which relations are legal, or what a finding against the convention looks like.
Generalising a convention had erased the convention.

## Decision

Every convention the skill can be *asked for* ships as its own resource.
That resource carries four things a shelving plan needs:
- the layout
- the finding table (finding → smell → operation → severity)
- the migration operation with its loss-free invariants
- a verification gate

It is selectable by name as an argument (`index okf-yaml <path>`), declarable as a dialect line, and detectable as an observed dialect.
That makes it rung 1 or 2 evidence, displacing the generic template rather than competing with it.
The general resource keeps the *choice* between arrangements and links down to each named instance; it never holds the instance's detail.

## Consequences

Adding a convention is now a known-shape task rather than an essay.
Audits of a repo that follows one judge it against its own rules instead of the generic ADR template.
The cost is one resource per convention.
The mirror of ADR-7's discipline applies: a named convention still needs an observable trigger, or naming it is just fashion.

## Lens

A convention the skill cannot be *invoked with by name* is documentation, not doctrine.
When distilling a worked example into the skill, ask two questions.
What would an agent need to file a finding against it, and to migrate a repo to it?
If the answer is not in one loadable file, the distillation is incomplete, no matter how well the general principle reads.
