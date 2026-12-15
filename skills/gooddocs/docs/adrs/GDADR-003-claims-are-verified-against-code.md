---
type: Architecture Decision
schemaVersion: 2
title: "Claims are verified by subagents reading code, never by trusting docs"
description: "Audit verdicts need evidence from the code, never from other prose"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
---

# GDADR-003: Claims are verified by subagents reading code, never by trusting docs

## Decision

### The lens

#### Given

Documentation drift research (just-in-time inconsistency detection, Swimm auto-sync) shows doc claims must be checked against the artifact, not against other prose.
LLMs readily "confirm" plausible text.

#### We prefer

An audit fan-out that gives each subagent the doc plus repo access, over trusting what the docs say.
Verdicts require `file:line` or command-output evidence.
Subagents run read-only commands only.

#### Because

A claim without evidence is `unverifiable`, never `confirmed`.
A new claim type in the check table has its evidence form defined first.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- `unverifiable` is an honest verdict category rather than a guess.

### Cons

- Audits cost subagent tokens.
