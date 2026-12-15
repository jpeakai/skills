---
type: Architecture Decision
schemaVersion: 2
title: "Audits are adversarial and execution-first"
description: "Subagents look for evidence a claim is false, running checks first"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/SKILL.md
---

# GDADR-008: Audits are adversarial and execution-first

## Relates to

- Hardens [GDADR-003](GDADR-003-claims-are-verified-against-code.md).

## Decision

### The lens

#### Given

Sycophancy research shows that LLMs confirm plausible claims at high rates and judges are swayed by detailed-but-wrong reasoning.
A real file:line citation can fail to entail the claim it decorates.

#### We prefer

Subagent briefs that say "find evidence this claim is FALSE", over briefs that ask for confirmation.
Executable checks outrank reading.
Verdicts split `confirmed-by-execution` vs `confirmed-by-reading (LLM judgment, not proof)`.
Remediation is fix-or-flag, never delete.

#### Because

A claim is only as confirmed as the strongest *non-LLM* mechanism that checked it.
Every new check is designed to maximize the executable share.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Audits report honest confidence tiers.

### Cons

- A "clean" audit is never presented as ground truth.
