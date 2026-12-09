# ADR-0041 — A plain-language lead opens every question

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114) |
| **Relates to** | extends ADR-0015: the lead is the first thing scanned |
| **Enforced in** | `SKILL.md` step 4.3 row 1 · § Never · `question-template.md` § Base template, § Filling rules |

> **Lens** — Explain the problem and the choice in at most three plain sentences before any table. Record IDs belong
> in `Already settled` and `Lens alignment`, never in the lead.

## Problem

### Symptom

The third round put the tension as record mechanics: one record's `Because` failing, another's `Unless`, narrowing
versus superseding. Every name was defined and every failure measured, and the question was harder to follow.

### Pain point

The user needed the physical problem: the MermaidJS Frontmatter can state only one text colour, the page can be light or dark, and
the stock colours fail on one of them. Record IDs replaced that explanation instead of supporting it.

## Decision

### The lens

- **Given** — a briefing whose reader arrives cold and scans from the top
- **We prefer** — a lead of at most three plain sentences, with no record IDs, ending in the decision sentence, over
  opening with the decision sentence and record mechanics
- **Because** — the user decides on the problem, and record IDs only help a reader who already holds the records
- **Unless** — never; unconditional

### In practice

- The lead comes before any table and holds at most three sentences; the `Decision to make` sentence is the last.
- A question with no problem behind it may use the decision sentence alone.
- Record IDs appear only in `Already settled` and `Lens alignment`.

## Consequences

### Pros

- The user can state what is being asked after reading three sentences.

### Cons

- The drafter must translate record mechanics into plain consequences, which takes work the IDs used to hide.
