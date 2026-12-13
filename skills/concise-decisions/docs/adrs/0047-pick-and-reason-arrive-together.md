---
type: Architecture Decision
schemaVersion: 2
title: The pick and its free text arrive together; the typed row carries the reasoning or the route
description: Test an answer surface by whether the pick and the why reach the agent together
tags: [answers, harnesses, routes]
status: proposed
accepted_on:
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/harnesses/*.md
  - skills/concise-decisions/resources/tbd-routes.md
  - hooks/tool_coach.py
---

# ADR-0047: The pick and its free text arrive together; the typed row carries the reasoning or the route

## Relates to

- Would supersede [ADR-0013](0013-free-text-on-the-chosen-option-is-the-contract.md) once accepted: its contract is restated here, without the preview mechanism.
- Would supersede [ADR-0029](0029-the-picker-other-option-carries-the-tbd-routes.md) once accepted: the routes move from an `Other:` option to the typed row.
- Depends on [ADR-0048](0048-permutations-take-one-tick.md), which allows `multiSelect` for a single pick.
- [ADR-0014](0014-previews-are-complete-outcomes-on-real-data.md), [ADR-0024](0024-render-then-recommend.md) and [ADR-0030](0030-routes-are-named-in-the-footer-not-tabled-per-question.md) mention a picker preview card.
  In a picker without previews, the option's description and the question text take its place.

## Decision

### The lens

#### Given

Any harness surface used to capture a decision, including one whose interface changes between versions.

The reasoning is the product.
A captured "why" becomes the lens that lets later questions be answered without asking at all.
The user was explicit that "multichoice and multi-select without space for freetext is a failure".
They were equally explicit that picking one option *and adding annotations* "IS THE POINT".

ADR-0013 reached that through a `preview` on every option, because the preview pane exposed a notes field.
Claude Code 2.1.339 removed previews from terminal questions, and the notes field with them.
The hook went on requiring previews that the tool rejected, so no question could reach the user.
The user then clarified that the preview was only "a way for questions to always allow an option for free text".
The purpose was "so I can write a reason whilst selecting one of the multiple choice options".

In live sessions on 2.1.346, typing on a single-select question replaced the pick.
With `multiSelect: true`, the answer held the ticked label and the typed text.
An `Other:` option collected no text, while the tool added a free-text row of its own.

#### We prefer

A surface that returns the pick and the user's free text together, over any surface that returns only one of them.

- The test is the answer the agent receives, not the field or pane that collects it.
- In Claude Code, a question sets `multiSelect: true`, and its text asks the user to tick one option and type why in the last row.
- That typed row also carries every TBD route and any different answer, so no option slot is spent on `Other:`.
- The hook denies a question that would lose the pick or the reasoning, and never requires a field the tool rejects.
- A harness that cannot return both routes to the session feed instead.
- A pick with no text is the missing-why case, handled by ADR-0016, never by asking again.
- The body says what the reasoning becomes ("becomes `<DECISION-ID>`'s Why").

#### Because

The reasoning is what makes future questions unnecessary.
A rule tied to what arrives survives an interface change; a rule tied to a field does not.

#### Unless

The contract never yields.
The `multiSelect` mechanism yields as soon as a harness can attach text to a single exclusive pick.

## Consequences

### Pros

- The lens is captured at the moment the decision is made, when the reasoning is cheapest to give.
- All four option slots are available for real options.

### Cons

- The tool labels its free-text row `Type something else`, so the question text must explain it.
- The reason stays optional: the user can submit a tick alone.
