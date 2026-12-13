---
type: Architecture Decision
schemaVersion: 2
title: Ask only what records and precedents leave open
description: Never offer an option a record forbids, and never ask what precedent settles. The question is the residue
tags: [records]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0021: Ask only what records and precedents leave open

## Relates to

- Extends [ADR-0008](0008-check-decision-records-before-asking.md): a record is applied to the options, not only cited.

## Decision

### The lens

#### Given

Decision records and external precedents that bear on the options, not only on whether to ask.

An accepted, unconditional decision record already settled half a question, yet the briefing offered an option that violated it.
A sub-choice that two external precedents agreed on was put to the user as theirs to make.
Where records live, and whether to accept them, was asked twice, although a recorded precedent already answered it.

The maintainer: "Does this question even need to be asked given our existing ADRs as a value system?"
Each option a record already rules out, and each bookkeeping question, spends the user's attention on a decision that was made.
The user wanted to decide the subject, not the process around it.

#### We prefer

Eliminating forbidden options and settling precedent-backed sub-choices and process items before composing, over citing the records and offering every option anyway.

The question is what is left after the records and precedents have done their work.
An option a record forbids is never offered, and a sub-choice or process item that precedent settles is never asked.

- After the search, classify each inventory item as **subject** (what the user owns) or **process** (where records live, whether to accept them, file placement).
- Settle process items by precedent, and settle sub-choices on which established precedents agree, stating each in one line.
- Remove every option an accepted record forbids before ranking; name the record in `Already settled`.

#### Because

A record that is checked but not applied leaves the user to re-make its decision.

#### Unless

Two applicable records or precedents conflict; then the conflict itself is the question, briefed as such.

## Consequences

### Pros

- Questions shrink to the residue the user actually owns.
- `Already settled` shows what the records removed, so check 3 can be verified at a glance.

### Cons

- Narrowing costs a pass over every option against every applicable record before anything is asked.
