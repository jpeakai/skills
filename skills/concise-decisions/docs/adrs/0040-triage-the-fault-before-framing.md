# ADR-0040 — A problem-driven question triages the fault before framing

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114) |
| **Relates to** | extends ADR-0023: research names the fault before the options are fixed |
| **Enforced in** | `SKILL.md` § Zoom out before you frame · step 4.3 row 1 · § Never · `question-template.md` |

> **Lens** — When something is broken, say where before asking how to fix it. Each component involved gets a verdict
> with evidence, and one plain sentence names the fault.

## Problem

### Symptom

A question about a failing check moved straight from "Decision to make" to options. Three rounds later the user
still asked which component was wrong: the check, the generated colours, the skill applying them, or the lint.

### Pain point

The maintainer: "You are still failing to explain and triage where is the fault, where is the tension plainly."
The plain diagnosis was available from the first round and never stated, so every option was judged blind.

## Decision

### The lens

- **Given** — a decision raised because something is broken, with several components involved
- **We prefer** — a fault triage (component, verdict, evidence, then the fault in one sentence) before the options,
  over options that assume the user already knows where the fault is
- **Because** — a fix cannot be chosen without knowing what is broken, and only the agent has measured it
- **Unless** — nothing is broken: the decision is a free design choice, and the triage block is omitted

### In practice

- The template carries a `Fault triage` block: one row per component, a verdict of correct, faulty or gap, and one
  line of evidence each, then a `Fault:` sentence.
- A question with nothing broken omits the block.
- Never offer options before the triage when something is broken.

## Consequences

### Pros

- The user sees where the fault is before weighing fixes, and a wrong diagnosis is visible and correctable.

### Cons

- Triage takes measurement before asking; a component that cannot be measured must say so in its evidence.
