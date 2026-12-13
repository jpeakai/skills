---
type: Architecture Decision
schemaVersion: 2
title: The reviewer restates the fault and the choice
description: "Check 1 is tested, not asserted: a restatement that misses the intent fails it"
tags: [review]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/fresh-reviewer.md
---

# ADR-0042: The reviewer restates the fault and the choice

## Relates to

- Extends [ADR-0032](0032-a-fresh-context-reviewer-grades-the-draft.md): check 1 becomes a test the reviewer can fail.

## Decision

### The lens

#### Given

A reviewer as expert as the drafter, answering yes or no about its own comprehension.

Part B's first question, "Can I make an informed decision?", came back yes in all three reviews of a question the user could not follow.

The reviewer is a model with repository access and the drafter's expertise, so a yes/no self-report cannot fail.
The check passed the gap it exists to catch.

#### We prefer

A restatement the drafter compares with its intent, over a self-reported yes.

Check 1 is tested, not asserted.
The reviewer restates the fault and the choice in its own words.
The drafter fails the check when the restatement does not match what it meant.

- Part B opens with B0: restate the fault and the choice in plain words, with no record IDs and no quotation.
- The drafter compares the restatement with its intent before reading any verdict; a mismatch fails B1.
- A mismatch is fixed in the lead or the fault triage, then reviewed afresh.

#### Because

A restatement exposes a gap in comprehension; a yes hides it.

#### Unless

Never; unconditional.

## Consequences

### Pros

- Check 1 can now fail, and its failure points at the lead.

### Cons

- The drafter judges the match, so a lenient drafter can still pass a weak restatement.
