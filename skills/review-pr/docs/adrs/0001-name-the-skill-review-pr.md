---
type: Architecture Decision
title: Name the skill review-pr
description: The code review skill is named review-pr, pairing it with snr-pr and avoiding the built-in code-review command
tags: [naming]
status: proposed
accepted_on:
provenance: Open decision in issue 106; recommendation by the implementing agent, awaiting the Maintainer.
enforced_in:
  - skills/review-pr/SKILL.md
---

# RP-0001: Name the skill review-pr

## Decision

### The lens

#### Given

Issue 106 offered `review-pr`, `code-review` or another name.
Claude Code ships a built-in `/code-review` command, so a skill of that name competes with it for the same invocation.
`pr-review` already names a richdocs document type and a Mermaid document type in this repository.
The downstream skill is `snr-pr`, and the two hand Findings from one to the other.

#### We prefer

`review-pr` over `code-review` and `pr-review`.

#### Because

It names the action and its unit of work in the order a user types it.
It shares the `-pr` suffix with `snr-pr`, so the pair reads as one workflow.
It collides with neither a Harness built-in nor an existing document type.

#### Unless

The skill grows to review artefacts that are not changes, such as a whole repository; then a broader name is needed.

## Consequences

### Pros

- Invocation is unambiguous in every Harness.
- The review and triage pair is discoverable together.

### Cons

- The skill also reviews a branch or a patch file with no PR, which the name understates.
