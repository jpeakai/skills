---
type: Architecture Decision
schemaVersion: 2
title: The reply grammar is two prose lines, and a bare route name is a valid answer
description: A reply grammar is instructions to a person, not a parser spec. Write the sentence, then accept what they type
tags: [answers]
status: accepted
accepted_on: 2026-08-24
enforced_in:
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/tbd-routes.md
  - skills/concise-decisions/resources/harnesses/*.md
---

# ADR-0017: The reply grammar is two prose lines, and a bare route name is a valid answer

## Relates to

- Binds the routes of [ADR-0003](0003-tbd-route-family-defer-is-partial-decision.md); the canonical semantics [ADR-0006](0006-text-feed-is-a-first-class-adapter.md) refers to.

## Decision

### The lens

#### Given

A text surface where the user types their answer freely.

The reply footer was a block of labelled forms, one line for each option letter and one for `TBD:`.
It read as a syntax to be obeyed.

It made a `TBD:` prefix look mandatory, so a user who simply typed `spike: the parser is the risk` appeared to be answering wrongly.
It also spent four lines of the answer surface restating what the options already said.

#### We prefer

Two prose lines inviting the answer, over a per-option reply-form block.

A reply grammar is instructions to a person, not a parser specification.
Write the sentence they should follow, then accept every reasonable thing they type instead.

- The footer is exactly: "Reply with A, B or C and your reasoning." / "Alternatively choose from `<explain|show|spike|defer|handoff|other|task>` and your reasoning to revise/iterate."
- A bare route name is a valid TBD answer.
  The `TBD:` prefix is accepted but never required.
- Replies are parsed leniently: the letter in either case, followed by a colon, a dash or "because …", reads as that option.
- A reply naming no option and no route is treated as `explain`, with the reply text as the unclear part.
- The route line is single-sourced in `tbd-routes.md`; the picker adapter maps onto it rather than restating it.

#### Because

The block implies a required syntax, while the prose says the same thing in less space and leaves the route names usable on their own.

#### Unless

Never; this one is unconditional.
Structured pickers bind their options to these same semantics rather than defining their own.

## Consequences

### Pros

- The answer surface is shorter, and the TBD routes stop looking like a fourth option with special syntax.
- Route names work identically whether typed bare or as an annotation on a picker option.

### Cons

- Lenient parsing has to be implemented by every adapter, and a genuinely ambiguous reply is silently read as `explain`.
