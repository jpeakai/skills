---
type: Architecture Decision
schemaVersion: 2
title: The recommendation shows its lens alignment
description: A recommendation is evidence the lenses were applied; show each lens against each option and name the gap
tags: [lens]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/shapes/*.md
  - skills/concise-decisions/resources/fresh-reviewer.md
---

# ADR-0033: The recommendation shows its lens alignment

## Relates to

- Extends [ADR-0019](0019-ranking-is-shown-not-only-performed.md) (the ranking is shown) and [ADR-0031](0031-installed-principles-are-the-portable-value-system.md) (principles are lenses) to the recommendation.

## Decision

### The lens

#### Given

A user who reads recommendations critically and uses a misaligned one as a signal.

The Recommendation line was one sentence of why.
It did not show which records or principles the agent applied.
So a recommendation that ignored a lens looked the same as one that followed every lens.

The literature review flagged anchoring on the recommendation.
The maintainer weighed it against their experience: "I am finding most of the time I do not agree with the recommendations to date.
so i do not believe it is a strong effect.

What I do value more is a researched and reasoned recommendation.
I want proof that work has been done to evaluate through the existing decision lenses to get an aligned recommendation.
It is quite salient when it is not aligned and doesn't make sense.
This is often a good signal that the decision framework has a gap, or due dilligence was not followed."

#### We prefer

A lens alignment table and a named gap before the Recommendation line, over a bare sentence of why.

A recommendation is evidence that the lenses were applied, not an opinion.
Show each lens against each option, recommend the option the lenses favour, and name the gap where no lens speaks.

- Each applicable lens gets a row, named so the user can open it; cells say:
  - `fits`
  - `breaks`
  - `silent`
- The recommended option is the one the rows favour, or the Recommendation names the lens it overrules and why.
- `Gap:` names what no lens covers; the user's reasoning there becomes the new lens.
- The fresh-context reviewer opens each cited lens and searches for omitted ones.
- The `(Recommended)` option keeps its place.
  Randomising position counters order effects, not the label's pull (`docs/research.md`).

#### Because

The table makes due diligence checkable, and a misalignment then points at either a missing lens or a skipped search.

#### Unless

The user's later decisions show they adopt recommendations without reading them; the anchoring evidence in `docs/research.md` would then call for a lean-first variant.

## Consequences

### Pros

- A misaligned recommendation is visible at a glance, and the gap row shows where the framework needs a lens.

### Cons

- Every question carries one more table, and the lens search must be done to fill it.
