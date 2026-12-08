# ADR-0043 — A revision never grows the lead

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-08 |
| **Provenance** | a diagram-contrast decision session, 2026-12-07 (issue #114) |
| **Relates to** | extends ADR-0025 and ADR-0032: a counterweight to findings that only add |
| **Enforced in** | `SKILL.md` step 4.4 · § Never · `question-template.md` · `resources/fresh-reviewer.md` |

> **Lens** — Review findings may add detail, never length to the lead. Detail goes in an appendix; a finding that
> cannot be met without growing the lead means the question must be split.

## Problem

### Symptom

Every adversarial finding asked for more: more records, caveats, names and options. Each of three rounds grew
longer and less clear.

### Pain point

The review loop rewarded completeness and nothing pushed towards a plainer statement. Rigour went up while the
user's ability to follow the question went down.

## Decision

### The lens

- **Given** — a review loop whose findings mostly ask for additions
- **We prefer** — holding the lead's length fixed and moving added detail to an appendix, over folding every finding
  into the question body
- **Because** — the lead is what the user decides from, and detail the decision survives without belongs elsewhere
- **Unless** — never; unconditional

### In practice

- A revision keeps the lead the same length or shorter.
- Detail a finding asks for goes into `Appendix: detail from review`.
- A finding that cannot be met without growing the lead splits the question.

## Consequences

### Pros

- Review improves rigour without costing clarity.

### Cons

- Detail in the appendix is easier to skip, so a decisive fact must be promoted into the lead in place of another.
