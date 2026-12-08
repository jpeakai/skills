# ADR-0042 — The reviewer restates the fault and the choice

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114) |
| **Relates to** | extends ADR-0032: check 1 becomes a test the reviewer can fail |
| **Enforced in** | `SKILL.md` step 4.4 · `resources/fresh-reviewer.md` |

> **Lens** — Check 1 is tested, not asserted. The reviewer restates the fault and the choice in its own words, and
> the drafter fails the check when the restatement does not match what it meant.

## Problem

### Symptom

Part B's first question, "Can I make an informed decision?", came back yes in all three reviews of a question the
user could not follow.

### Pain point

The reviewer is a model with repository access and the drafter's expertise, so a yes/no self-report cannot fail.
The check passed the gap it exists to catch.

## Decision

### The lens

- **Given** — a reviewer as expert as the drafter, answering yes or no about its own comprehension
- **We prefer** — a restatement the drafter compares with its intent, over a self-reported yes
- **Because** — a restatement exposes a gap in comprehension; a yes hides it
- **Unless** — never; unconditional

### In practice

- Part B opens with B0: restate the fault and the choice in plain words, with no record IDs and no quotation.
- The drafter compares the restatement with its intent before reading any verdict; a mismatch fails B1.
- A mismatch is fixed in the lead or the fault triage, then reviewed afresh.

## Consequences

### Pros

- Check 1 can now fail, and its failure points at the lead.

### Cons

- The drafter judges the match, so a lenient drafter can still pass a weak restatement.
