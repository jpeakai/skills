---
type: Architecture Decision
title: Research starts only after the user confirms the Anchor
description: The Anchor phase ends in a hard stop that only explicit user confirmation releases
tags: [blindspots, workflow]
status: accepted
accepted_on: 2026-12-09
provenance: Issue 79 acceptance criterion that the Anchor phase needs explicit user confirmation before research begins, from an ad hoc lateral review that worked when its grounding was agreed first.
enforced_in:
  - skills/blindspots/SKILL.md
---

# BS-001: Research starts only after the user confirms the Anchor

## Decision

### The lens

#### Given

Every finding is measured against the subject's premise, intent and core value.
An agent restating a subject can misread it, and research built on a misreading spends parallel subagent sessions on the wrong questions.

#### We prefer

Mutual alignment and agreement before proceeding to deeper research.
A hard stop after the Anchor, released only by the user's explicit confirmation, over proceeding on an assumed or silent approval.

#### Because

Correcting an Anchor costs one turn; correcting a finished RichDocs Explainer costs the whole research run.
The user owns what the subject is for, so only the user can confirm it.

#### Unless

The user supplies a written Anchor in the request itself; then that text is the confirmed Anchor and the stop has already happened.

## Consequences

### Pros

- Findings are grounded in a premise the user agreed.
- A misread subject is caught before any subagent starts.

### Cons

- The skill cannot run unattended end to end.
