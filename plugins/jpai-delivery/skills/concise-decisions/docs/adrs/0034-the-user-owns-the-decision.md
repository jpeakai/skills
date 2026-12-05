# ADR-0034 — The user owns the decision and its liability

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer discussion of the concise-decisions literature review, 2026-12-06 |
| **Relates to** | grounds ADR-0013 (the reasoning is captured) and ADR-0033 (the recommendation is checkable) |
| **Enforced in** | `SKILL.md` § Who owns the decision · `question-template.md` § Filling rules |

> **Lens** — The user is accountable for every decision, so the skill helps them own it: it spends their discretion
> on the most impactful questions and lays out values, costs, risks and how each risk is managed. It never chooses
> what to value.

## Problem

### Symptom

The skill said why it asks (the reasoning becomes a lens) but not on whose behalf. Without that premise, a
recommendation can drift into the agent deciding, and a risk can be accepted without the user seeing it.

### Pain point

The maintainer: "Ultimately, the concise-decisions skill recognises that AI is not a legal entity. I am. I am
ultimately liable for my decisions. The skill is a tool to assist me in owning that liability and responsibility. So
it assists in asking the right questions that are the most impactful to make best use of my discretion and
ultimately judgements on what are things we value and what are things we consider costs or risks and how we manage
them."

## Decision

### The lens

- **Given** — a user who carries the liability for decisions an agent helps make
- **We prefer** — an agent that researches, narrows and recommends, over one that decides what to value or which
  risk to accept
- **Because** — accountability cannot be delegated to a tool, so the tool's job is to make the user's judgement
  informed and cheap to exercise
- **Unless** — never; unconditional

### In practice

- `SKILL.md` opens with who owns the decision.
- A Con names the cost or risk and, where there is one, how it would be managed.
- The pragmatic default applies only values the user has already recorded.

## Consequences

### Pros

- Every question shows the user the risk they are accepting, not only the option they are picking.

### Cons

- Cons lines grow when an option carries a managed risk.
