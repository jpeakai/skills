---
type: Architecture Decision
title: Post Findings as PR comments from this skill only on explicit request
description: Inline PR comments are an opt-in output of review-pr, posted as one COMMENT review with the Agent prefix
tags: [integration, scope]
status: proposed
accepted_on:
provenance: Open decision in issue 106 on whether PR comment posting lives in this skill or the Harness; recommendation by the implementing agent, awaiting the Maintainer.
enforced_in:
  - skills/review-pr/SKILL.md
---

# RP-0004: Post Findings as PR comments from this skill only on explicit request

## Decision

### The lens

#### Given

snr-pr reads review feedback from PR discussion threads.
Not every Harness offers a way to post inline comments, and those that do differ.
snr-pr begins every agent-authored reply with `Agent:`.
Issue 106 proposes inline comments as an opt-in output beside the default chat report.

#### We prefer

Posting from this skill, only when the user asks, as one review with event `COMMENT` and one inline comment per Finding, each starting with `Agent:`.
Over leaving posting to whatever the Harness provides.

#### Because

Posted threads are where snr-pr reads feedback, so posting closes the review and triage loop in every Harness.
One `COMMENT` review never approves or blocks, so the skill stays report-only.
The `Agent:` prefix matches snr-pr, so readers can tell agent comments from human ones.

#### Unless

The Harnesses converge on a common posting tool that preserves the prefix; then delegate posting to it.

## Consequences

### Pros

- The same review reaches snr-pr in any Harness with `gh`.
- Default runs write nothing outside the conversation.

### Cons

- The skill depends on `gh` and its authentication for this one output.
