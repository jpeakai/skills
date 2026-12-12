---
type: Architecture Decision
schemaVersion: 2
title: Lateral probes extend the adversarial pass
description: Challenge the question, the options and the recommendation from the angles the literature found missing
tags: [review]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/fresh-reviewer.md
  - skills/concise-decisions/resources/question-template.md
---

# ADR-0035: Lateral probes extend the adversarial pass

## Relates to

- Extends [ADR-0025](0025-adversarial-pass-before-sending.md) (the adversarial pass) and [ADR-0032](0032-a-fresh-context-reviewer-grades-the-draft.md) (the reviewer runs it).

## Decision

### The lens

#### Given

An adversarial pass that challenged the options and premise but not the question's value, timing or the recommendation's evidence.

The adversarial pass asked five questions about the options and the premise.
The literature review found gaps:

- questions whose answer changes nothing
- unverified presuppositions
- poorly timed goal questions
- options that are not distinct
- an unargued last option
- order effects
- an unchecked flip claim
- picks that echo a lens without evidence
- confident wording on weak picks


The maintainer accepted the probes from sections 1.5.1 and 1.5.2 in full and items 2, 4 and 5 of 1.5.3.
Of the premortem and base-rate probes: "1&3 I'm not sure they fit or are appropriate".
Of section 1.5.4: "None of 1.5.4 seems appropriate."

#### We prefer

Ten accepted probes run by the drafter and again by the reviewer, over the five questions alone or every probe the literature suggests.

Challenge the question, the options and the recommendation from the angles the research found missing, and keep only the probes the maintainer accepted as fitting.

- Probes 6 to 9 test the question, 10 to 12 the options, 13 to 15 the recommendation.
- An unsure recommendation says so and names the claim it hinges on.
- Not adopted: the premortem, the base rate, holding under pushback, rechecking output against the answer, and naming absent stakeholders.

#### Because

Each accepted probe targets a failure the evidence documents, and the maintainer judged the rest a poor fit.

#### Unless

An eval shows a probe never changes a question; that probe is retired by a superseding ADR.

## Consequences

### Pros

- The reviewer has named angles to attack, each backed in `docs/research.md`.

### Cons

- The pass grows from five checks to fifteen, and each draft takes longer to review.
