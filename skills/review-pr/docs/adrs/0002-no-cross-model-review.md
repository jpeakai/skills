---
type: Architecture Decision
title: Review with the active model only and never send code to another provider
description: Cross-model review is off with no opt-in in the first version
tags: [privacy, scope]
status: proposed
accepted_on:
provenance: Open decision in issue 106, whose Avoid list rejects cross-model review by default; recommendation by the implementing agent, awaiting the Maintainer.
enforced_in:
  - skills/review-pr/SKILL.md
---

# RP-0002: Review with the active model only and never send code to another provider

## Decision

### The lens

#### Given

The reference design treats invoking its review as consent to send the diff to a second model provider.
Issue 106 lists that behaviour under Avoid and asks whether cross-model review is off or opt-in only.
The repository a user reviews may be private, and its owner may not have approved another provider.
No eval yet shows a recall gap that a second provider would close.

#### We prefer

No cross-model review in the first version, over an opt-in flag gated by explicit consent.

#### Because

Sending code to another provider is a data-sharing decision that a review request does not imply.
An opt-in path is code, documentation and tests for a benefit no evidence supports yet.
Leaving it out keeps the first version small, as issue 106 asks.

#### Unless

Seeded-bug evals show Findings that a second provider catches and the active model misses.
Then add an opt-in that names the provider and asks for consent on every run.

## Consequences

### Pros

- No review sends repository content anywhere the user did not choose.
- The runtime path has one model and no provider configuration.

### Cons

- Blind spots shared by one model family go uncorrected.
