---
type: Architecture Decision
schemaVersion: 2
title: A plain-language lead opens every question
description: At most three plain sentences before any table; record IDs stay in `Already settled` and `Lens alignment`
tags: [briefing]
status: accepted
accepted_on: 2026-12-08
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0041: A plain-language lead opens every question

## Relates to

- Extends [ADR-0015](0015-the-briefing-is-scanned-not-read.md): the lead is the first thing scanned.

## Decision

### The lens

#### Given

A briefing whose reader arrives cold and scans from the top.

The third round put the tension as record mechanics: one record's `Because` failing, another's `Unless`, narrowing versus superseding.
Every name was defined and every failure measured, and the question was harder to follow.

The user needed the physical problem.
The MermaidJS Frontmatter can state only one text colour, the page can be light or dark, and the stock colours fail on one of them.
Record IDs replaced that explanation instead of supporting it.

#### We prefer

A lead of at most three plain sentences, with no record IDs, ending in the decision sentence.
Over opening with the decision sentence and record mechanics.

Explain the problem and the choice in at most three plain sentences before any table.
Record IDs belong in `Already settled` and `Lens alignment`, never in the lead.

- The lead comes before any table and holds at most three sentences; the `Decision to make` sentence is the last.
- A question with no problem behind it may use the decision sentence alone.
- Record IDs appear only in `Already settled` and `Lens alignment`.

#### Because

The user decides on the problem, and record IDs only help a reader who already holds the records.

#### Unless

Never; unconditional.

## Consequences

### Pros

- The user can state what is being asked after reading three sentences.

### Cons

- The drafter must translate record mechanics into plain consequences, which takes work the IDs used to hide.
