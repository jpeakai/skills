---
type: Architecture Decision
title: "Claims are verified by subagents reading code, never by trusting docs"
description: "Audit verdicts need evidence from the code, never from other prose"
tags: [gooddocs]
status: accepted
accepted_on:
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-3: Claims are verified by subagents reading code, never by trusting docs

## Context

Documentation drift research (just-in-time inconsistency detection, Swimm auto-sync) shows doc claims must be checked against the artifact, not against other prose.
LLMs readily "confirm" plausible text.

## Decision

The audit fan-out gives each subagent the doc plus repo access.
Verdicts require `file:line` or command-output evidence.
Subagents run read-only commands only.

## Consequences

Audits cost subagent tokens; `unverifiable` is an honest verdict category rather than a guess.

## Lens

A claim without evidence is `unverifiable`, never `confirmed`.
If adding a new claim type to the check table, define its evidence form first.
