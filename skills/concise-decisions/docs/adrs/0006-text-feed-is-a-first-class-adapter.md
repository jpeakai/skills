---
type: Architecture Decision
schemaVersion: 2
title: The text feed is a first-class adapter
description: Environment degradation changes where the answer is typed; requirement degradation is never an adapter's call
tags: [harnesses]
status: accepted
accepted_on: 2026-08-23
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/harnesses/session-feed.md
  - skills/concise-decisions/resources/harnesses/codex.md
---

# ADR-0006: The text feed is a first-class adapter

## Relates to

- [ADR-0017](0017-reply-grammar-is-two-prose-lines.md) makes the reply footer's grammar the canonical semantics.
- [ADR-0030](0030-routes-are-named-in-the-footer-not-tabled-per-question.md) sets where the routes are named.

## Decision

### The lens

#### Given

A harness with no structured single-select surface carrying per-option free text.

Codex's structured question surface is tied to Plan mode, and the skill is used while refining planning documents in Default mode.
A text-only rendering was rehearsed instead, and signed off across all five shapes.

Calling that rendering a "fallback" invites it to be treated as a lesser form: compressed briefings, dropped sections, "it is only text".
That is requirement degradation dressed as environment sensing, and it is the failure mode the whole skill exists to prevent.

#### We prefer

A complete text adapter with a reply footer, over a compressed "fallback" rendering.

Environment degradation changes *where the answer is typed*.
Requirement degradation is never an adapter's call.

- `session-feed.md` renders all nine sections, and its reply footer names the TBD routes (ADR-0030).
- `codex.md` routes to it in every Codex mode, and records what remains unverified about Plan mode.
- The reply grammar is the canonical semantics that structured pickers must also honour.
- Replies are parsed leniently, with or without a colon or dash after the letter, and in either case.
  "B because …" reads as B, and a bare route name is a TBD answer.
- The adapter is announced in one clause when it is not the structured one.

#### Because

The requirement is set by the user, not by the harness; only the input mechanism changes.

#### Unless

Never; this one is unconditional.
"Fallback" language is forbidden even where the structured surface exists and is merely unavailable this session.

## Consequences

### Pros

- Text-only harnesses get the full anatomy, so the skill is portable without being weakened.
- The reply grammar became the shared semantics both adapter families implement.

### Cons

- Two adapters must be kept in agreement whenever the routes or footer change.
