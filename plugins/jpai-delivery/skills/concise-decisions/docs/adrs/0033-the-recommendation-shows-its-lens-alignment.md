# ADR-0033 — The recommendation shows its lens alignment

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer review of the concise-decisions literature review, 2026-12-06 |
| **Relates to** | extends ADR-0019 (the ranking is shown) and ADR-0031 (principles are lenses) to the recommendation |
| **Enforced in** | `SKILL.md` step 4.3 row 7 · `question-template.md` · `shapes/*.md` · `resources/fresh-reviewer.md` |

> **Lens** — A recommendation is evidence that the lenses were applied, not an opinion. Show each lens against each
> option, recommend the option the lenses favour, and name the gap where no lens speaks.

## Problem

### Symptom

The Recommendation line was one sentence of why. It did not show which records or principles the agent applied, so
a recommendation that ignored a lens looked the same as one that followed every lens.

### Pain point

The literature review flagged anchoring on the recommendation. The maintainer weighed it against their experience:
"I am finding most of the time I do not agree with the recommendations to date. so i do not believe it is a strong
effect. What I do value more is a researched and reasoned recommendation. I want proof that work has been done to
evaluate through the existing decision lenses to get an aligned recommendation. It is quite salient when it is not
aligned and doesn't make sense. This is often a good signal that the decision framework has a gap, or due dilligence
was not followed."

## Decision

### The lens

- **Given** — a user who reads recommendations critically and uses a misaligned one as a signal
- **We prefer** — a lens alignment table and a named gap before the Recommendation line, over a bare sentence of why
- **Because** — the table makes due diligence checkable, and a misalignment then points at either a missing lens or
  a skipped search
- **Unless** — the user's later decisions show they adopt recommendations without reading them; the anchoring
  evidence in `docs/research.md` would then call for a lean-first variant

### In practice

- Each applicable lens gets a row, named so the user can open it; cells say `fits`, `breaks` or `silent`.
- The recommended option is the one the rows favour, or the Recommendation names the lens it overrules and why.
- `Gap:` names what no lens covers; the user's reasoning there becomes the new lens.
- The fresh-context reviewer opens each cited lens and searches for omitted ones.
- The `(Recommended)` option keeps its place. Randomising position counters order effects, not the label's pull
  (`docs/research.md`).

## Consequences

### Pros

- A misaligned recommendation is visible at a glance, and the gap row shows where the framework needs a lens.

### Cons

- Every question carries one more table, and the lens search must be done to fill it.
