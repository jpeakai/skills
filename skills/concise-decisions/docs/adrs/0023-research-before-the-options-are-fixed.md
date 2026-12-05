# ADR-0023 — Research before the options are fixed

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a colour-defaults decision session, 2026-12-03 (issue #62) |
| **Relates to** | feeds ADR-0021 (precedents settle sub-choices) and ADR-0024 (simulation precedes the recommendation) |
| **Enforced in** | `SKILL.md` § Research before you frame · `question-template.md` § Already settled |

> **Lens** — Options are chosen from evidence gathered for this decision, not from memory. Verify the precedents and
> simulate on real data before the option set is fixed, and show what was found.

## Problem

### Symptom

External precedents were quoted from memory rather than checked before the options were framed. Later in the same
session, a cited record turned out to be the wrong one when the user asked what it said.

### Pain point

The maintainer: "Reflect over the existing ADRs and value system we have already established, DO RESEARCH, show me
the BEST RANKED OPTIONS." An option set built from recall can miss the best option, and a misquoted precedent makes
the user verify the agent's sources before they can decide.

## Decision

### The lens

- **Given** — a decision that external precedents, standards or the user's real data can inform
- **We prefer** — verifying each precedent at its source and simulating each option on real data before fixing the
  options, over framing options from recall and researching only if asked
- **Because** — the option set decides what the user can choose; research after framing cannot add the option
  it missed
- **Unless** — no external precedent or data bears on the decision; the briefing then says so in one line

### In practice

- Before fixing options, read the cited precedents at their source and run each candidate on the user's real data
  where it can be run.
- `Already settled` carries a `Researched:` line after `Checked:`, naming the sources read and what they showed.
- Cite a record only after reading it in this session.

## Consequences

### Pros

- The ranked options rest on evidence the user can follow without redoing the research.

### Cons

- Research lengthens the time before the first question, including for decisions that turn out simple.
