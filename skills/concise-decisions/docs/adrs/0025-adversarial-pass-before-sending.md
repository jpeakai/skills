---
type: Architecture Decision
schemaVersion: 2
title: An adversarial pass runs before the five-question check
description: Every option must earn the user's attention, and the premise must be verified, not assumed
tags: [review]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0025: An adversarial pass runs before the five-question check

## Relates to

- Extends [ADR-0007](0007-five-question-check-is-the-acceptance-rubric.md): a second gate, run first, that grades the options rather than the surface.

## Decision

### The lens

#### Given

A composed question about to be checked and sent.

No one asked whether each option deserved the user's attention, or whether the question needed asking at all.
An earlier question in the same session had a wrong premise.
The maintainer had asked for scepticism of default premises, and the next question still went unchallenged.

The maintainer's words, which become the gate:

- "Are these actually the best options worthy of my consideration?"
- "Does this question even need to be asked given our existing ADRs as a value system?"
- "Have I done a reasonable amount of due dilligence researching the options?"
- "Have I framed the question and the options with enough information that someone coming in cold can follow the decision being asked?"

The five-question check grades the answer surface; it never asks whether the options or the premise are sound.

#### We prefer

An adversarial pass over the options and the premise, run before the five-question check, over grading the surface alone.

Before grading how a question reads, challenge whether it deserves to be asked.
Every option must earn the user's attention, and the question's premise must be verified, not assumed.

- Run the four maintainer questions, plus "Is the premise verified rather than assumed?", as the agent, before the five-question check.
- A "no" means returning to narrowing or research, not rewording.

#### Because

A well-formed question about the wrong options, or on a false premise, passes the surface checks and still wastes the user's attention.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Weak options and false premises are caught before the user sees them.

### Cons

- A second gate adds a pass to every question, and it can send a nearly finished question back to research.
