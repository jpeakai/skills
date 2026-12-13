---
type: Architecture Decision
schemaVersion: 2
title: Research before the options are fixed
description: Verify precedents and simulate on real data before fixing options, and show what was found
tags: [research]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0023: Research before the options are fixed

## Relates to

- Feeds [ADR-0021](0021-ask-only-what-records-and-precedents-leave-open.md) (precedents settle sub-choices) and [ADR-0024](0024-render-then-recommend.md) (simulation precedes the recommendation).

## Decision

### The lens

#### Given

A decision that external precedents, standards or the user's real data can inform.

External precedents were quoted from memory rather than checked before the options were framed.
Later in the same session, a cited record turned out to be the wrong one when the user asked what it said.

The maintainer: "Reflect over the existing ADRs and value system we have already established, DO RESEARCH, show me the BEST RANKED OPTIONS."
An option set built from recall can miss the best option.
A misquoted precedent makes the user verify the agent's sources before they can decide.

#### We prefer

Verifying each precedent at its source and simulating each option on real data before fixing the options.
Over framing options from recall and researching only if asked.

Options are chosen from evidence gathered for this decision, not from memory.
Verify the precedents and simulate on real data before the option set is fixed, and show what was found.

- Before fixing options, read the cited precedents at their source and run each candidate on the user's real data where it can be run.
- `Already settled` carries a `Researched:` line after `Checked:`, naming the sources read and what they showed.
- Cite a record only after reading it in this session.

#### Because

The option set decides what the user can choose; research after framing cannot add the option it missed.

#### Unless

No external precedent or data bears on the decision; the briefing then says so in one line.

## Consequences

### Pros

- The ranked options rest on evidence the user can follow without redoing the research.

### Cons

- Research lengthens the time before the first question, including for decisions that turn out simple.
