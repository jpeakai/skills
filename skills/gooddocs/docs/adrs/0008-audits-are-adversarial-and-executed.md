---
type: Architecture Decision
title: "Audits are adversarial and execution-first"
description: "Subagents look for evidence a claim is false, running checks first"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# ADR-8: Audits are adversarial and execution-first

## Relates to

- Hardens [ADR-3](0003-claims-are-verified-against-code.md).

## Context

Sycophancy research: LLMs confirm plausible claims at high rates and judges are swayed by detailed-but-wrong reasoning.
A real file:line citation can fail to entail the claim it decorates.

## Decision

Subagent briefs say "find evidence this claim is FALSE", and executable checks outrank reading.
Verdicts split `confirmed-by-execution` vs `confirmed-by-reading (LLM judgment, not proof)`.
Remediation is fix-or-flag, never delete.

## Consequences

Audits report honest confidence tiers; a "clean" audit is never presented as ground truth.

## Lens

A claim is only as confirmed as the strongest *non-LLM* mechanism that checked it; design every new check to maximize the executable share.
