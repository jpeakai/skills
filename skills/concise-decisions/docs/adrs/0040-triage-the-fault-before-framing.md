---
type: Architecture Decision
schemaVersion: 2
title: A problem-driven question triages the fault before framing
description: "When something is broken, say where before asking how to fix it: a verdict per component, then the fault"
tags: [framing]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0040: A problem-driven question triages the fault before framing

## Relates to

- Extends [ADR-0023](0023-research-before-the-options-are-fixed.md): research names the fault before the options are fixed.

## Decision

### The lens

#### Given

A decision raised because something is broken, with several components involved.

A question about a failing check moved straight from "Decision to make" to options.
Three rounds later the user still asked which component was wrong: the check, the generated colours, the skill applying them, or the lint.

The maintainer: "You are still failing to explain and triage where is the fault, where is the tension plainly."
The plain diagnosis was available from the first round and never stated, so every option was judged blind.

#### We prefer

A fault triage before the options: component, verdict, evidence, then the fault in one sentence.
Over options that assume the user already knows where the fault is.

When something is broken, say where before asking how to fix it.
Each component involved gets a verdict with evidence, and one plain sentence names the fault.

- The template carries a `Fault triage` block, with one row per component.
  Each row has a verdict of correct, faulty or gap and one line of evidence; a `Fault:` sentence follows.
- A question with nothing broken omits the block.
- Never offer options before the triage when something is broken.

#### Because

A fix cannot be chosen without knowing what is broken, and only the agent has measured it.

#### Unless

Nothing is broken: the decision is a free design choice, and the triage block is omitted.

## Consequences

### Pros

- The user sees where the fault is before weighing fixes, and a wrong diagnosis is visible and correctable.

### Cons

- Triage takes measurement before asking; a component that cannot be measured must say so in its evidence.
