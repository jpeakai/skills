# ADR-0045 — Zoom out before framing: purposes decide before local rules

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114, maintainer's addendum) |
| **Relates to** | extends ADR-0021: a question the components' purposes answer is not asked |
| **Enforced in** | `SKILL.md` § Zoom out before you frame · § Never |

> **Lens** — Before asking, restate what each component is for. If those purposes answer the question, act. A
> conflict between a gate and the system's goal is a bug in the gate, not a decision for the user.

## Problem

### Symptom

After the plain triage, the maintainer showed the existing value system already answered the question: defaults
must comply, the skill applies them, and a post-check resting on a legacy rule must follow. The agent spent three
rounds on record mechanics and never asked what the system's purpose implied.

### Pain point

The question never needed asking. Hyperfixation on local rules turned a bug in a legacy check into three rounds of
the user's attention.

## Decision

### The lens

- **Given** — a question that appears to set local rules, records or checks against each other
- **We prefer** — restating each component's purpose and letting those purposes decide, over arbitrating between
  the local rules
- **Because** — rules serve purposes, and a rule that conflicts with its system's goal is wrong, often legacy
- **Unless** — the purposes themselves conflict; that conflict is the question

### In practice

- Before composing, and first on every re-ask: restate each component's purpose from the project's goals.
- If the purposes answer it, act and state the answer in one line.
- Treat a conflict between a gate and the goal as a bug in the gate.
- Read the question as the user, cold; "why is this even a question?" fails it.

## Consequences

### Pros

- Questions that the system's purpose answers are resolved without the user.

### Cons

- The agent must know each component's purpose; where it is unrecorded, that gap is worth asking about instead.
