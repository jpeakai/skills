# ADR-0021 — Ask only what records and precedents leave open

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a colour-defaults decision session, 2026-12-03, and its recurrence, 2026-12-06 (issue #62) |
| **Relates to** | extends ADR-0008: a record is applied to the options, not only cited |
| **Enforced in** | `SKILL.md` step 2 · § Narrow before you frame · § Never |

> **Lens** — The question is what is left after the records and precedents have done their work. An option a record
> forbids is never offered, and a sub-choice or process item that precedent settles is never asked.

## Problem

### Symptom

An accepted, unconditional decision record already settled half a question, yet the briefing offered an option that
violated it. A sub-choice that two external precedents agreed on was put to the user as theirs to make. Where records
live, and whether to accept them, was asked twice, although a recorded precedent already answered it.

### Pain point

The maintainer: "Does this question even need to be asked given our existing ADRs as a value system?" Each option a
record already rules out, and each bookkeeping question, spends the user's attention on a decision that was made.
The user wanted to decide the subject, not the process around it.

## Decision

### The lens

- **Given** — decision records and external precedents that bear on the options, not only on whether to ask
- **We prefer** — eliminating forbidden options and settling precedent-backed sub-choices and process items before
  composing, over citing the records and offering every option anyway
- **Because** — a record that is checked but not applied leaves the user to re-make its decision
- **Unless** — two applicable records or precedents conflict; then the conflict itself is the question, briefed
  as such

### In practice

- After the search, classify each inventory item as **subject** (what the user owns) or **process** (where records
  live, whether to accept them, file placement).
- Settle process items by precedent, and settle sub-choices on which established precedents agree, stating each in
  one line.
- Remove every option an accepted record forbids before ranking; name the record in `Already settled`.

## Consequences

### Pros

- Questions shrink to the residue the user actually owns.
- `Already settled` shows what the records removed, so check 3 can be verified at a glance.

### Cons

- Narrowing costs a pass over every option against every applicable record before anything is asked.
