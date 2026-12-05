# ADR-0035 — Lateral probes extend the adversarial pass

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer review of section 1.5 of the concise-decisions literature review, 2026-12-06 |
| **Relates to** | extends ADR-0025 (the adversarial pass) and ADR-0032 (the reviewer runs it) |
| **Enforced in** | `SKILL.md` step 4.4 · `resources/fresh-reviewer.md` · `question-template.md` Recommendation line |

> **Lens** — Challenge the question, the options and the recommendation from the angles the research found missing,
> and keep only the probes the maintainer accepted as fitting.

## Problem

### Symptom

The adversarial pass asked five questions about the options and the premise. The literature review found gaps:
questions whose answer changes nothing, unverified presuppositions, poorly timed goal questions, options that are not
distinct, an unargued last option, order effects, an unchecked flip claim, picks that echo a lens without evidence,
and confident wording on weak picks.

### Pain point

The maintainer accepted the probes from sections 1.5.1 and 1.5.2 in full and items 2, 4 and 5 of 1.5.3. Of the
premortem and base-rate probes: "1&3 I'm not sure they fit or are appropriate". Of section 1.5.4: "None of 1.5.4
seems appropriate."

## Decision

### The lens

- **Given** — an adversarial pass that challenged the options and premise but not the question's value, timing or
  the recommendation's evidence
- **We prefer** — ten accepted probes run by the drafter and again by the reviewer, over the five questions alone or
  every probe the literature suggests
- **Because** — each accepted probe targets a failure the evidence documents, and the maintainer judged the rest a
  poor fit
- **Unless** — an eval shows a probe never changes a question; that probe is retired by a superseding ADR

### In practice

- Probes 6 to 9 test the question, 10 to 12 the options, 13 to 15 the recommendation.
- An unsure recommendation says so and names the claim it hinges on.
- Not adopted: the premortem, the base rate, holding under pushback, rechecking output against the answer, and naming
  absent stakeholders.

## Consequences

### Pros

- The reviewer has named angles to attack, each backed in `docs/research.md`.

### Cons

- The pass grows from five checks to fifteen, and each draft takes longer to review.
