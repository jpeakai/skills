---
type: Architecture Decision
schemaVersion: 2
title: The user owns the decision and its liability
description: "The skill helps the user own a decision: it lays out values, costs, risks and their management, and never chooses what to value"
tags: [ownership]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0034: The user owns the decision and its liability

## Relates to

- Grounds [ADR-0013](superseded/0013-free-text-on-the-chosen-option-is-the-contract.md) (the reasoning is captured) and [ADR-0033](0033-the-recommendation-shows-its-lens-alignment.md) (the recommendation is checkable).

## Decision

### The lens

#### Given

A user who carries the liability for decisions an agent helps make.

The skill said why it asks (the reasoning becomes a lens) but not on whose behalf.
Without that premise, a recommendation can drift into the agent deciding, and a risk can be accepted without the user seeing it.

The maintainer:

```text
Ultimately, the concise-decisions skill recognises that AI is not a legal entity.
I am.
I am ultimately liable for my decisions.
The skill is a tool to assist me in owning that liability and responsibility.
So it assists in asking the right questions that are the most impactful to make best use of my discretion and ultimately judgements on what are things we value and what are things we consider costs or risks and how we manage them.
```

#### We prefer

An agent that researches, narrows and recommends, over one that decides what to value or which risk to accept.

The user is accountable for every decision, so the skill helps them own it.
It spends their discretion on the most impactful questions and lays out values, costs, risks and how each risk is managed.
It never chooses what to value.

- `SKILL.md` opens with who owns the decision.
- A Con names the cost or risk and, where there is one, how it would be managed.
- The pragmatic default applies only values the user has already recorded.

#### Because

Accountability cannot be delegated to a tool, so the tool's job is to make the user's judgement informed and cheap to exercise.

#### Unless

Never; unconditional.

## Consequences

### Pros

- Every question shows the user the risk they are accepting, not only the option they are picking.

### Cons

- Cons lines grow when an option carries a managed risk.
