---
type: Architecture Decision
schemaVersion: 2
title: Free text on the chosen option is the contract, not a courtesy
description: A surface that captures the choice but not the why is not an answer surface
tags: [answers]
status: superseded by ADR-0047
accepted_on: 2026-08-24
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/harnesses/*.md
---

# ADR-0013: Free text on the chosen option is the contract, not a courtesy

## Relates to

- Makes check 4 of [ADR-0007](../0007-five-question-check-is-the-acceptance-rubric.md) binding; [ADR-0005](0005-no-multi-select-composing-options-become-permutations.md) is the multi-select case of it.
- Superseded by [ADR-0047](../0047-pick-and-reason-arrive-together.md) (the contract, without the preview mechanism).

## Decision

### The lens

#### Given

Any harness surface used to capture a decision.

A single-select picker was used whose options carried no per-option free text.
The tool's automatic "Other" escape proved unreliable, so in the user's words they were "cornered into 3 bad choices".

The reasoning is the product.
A captured "why" becomes the lens that lets later questions be answered without asking at all.
So a surface that drops it does not merely lose a nicety, it breaks the mechanism the whole loop runs on.
The user was explicit that "multichoice and multi-select without space for freetext is a failure".
They were equally explicit about why the good case works: picking one option *and adding annotations* "IS THE POINT".

#### We prefer

A surface carrying free text on the selected option, over any surface that captures only the choice.

A surface that captures the choice but not the why is not an answer surface.
If a harness cannot carry reasoning on the selected option, it is not an adapter for this skill.

- Every option in a structured picker carries a `preview`, because the preview pane is what exposes the annotation channel.
- A harness whose selected option cannot carry free text routes to the session feed instead.
- An option selected with no annotation is the missing-why case, handled by ADR-0016, never by asking again.
- The answer surface says what the reasoning becomes ("becomes `<DECISION-ID>`'s Why").

#### Because

The reasoning is what makes future questions unnecessary, and a choice without it is a decision the skill cannot reuse.

#### Unless

Never; this one is unconditional.
A surface that cannot carry reasoning is not degraded to, it is routed away from (ADR-0006).

## Consequences

### Pros

- The lens is captured at the moment the decision is made, when the reasoning is cheapest to give.
- Adapter selection has an objective test rather than a preference.

### Cons

- Otherwise-usable harness surfaces are ruled out entirely on one missing capability.
