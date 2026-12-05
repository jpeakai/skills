# ADR-0036 — Lenses in conflict are raised to be resolved

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer discussion of section 1.7 of the concise-decisions literature review, 2026-12-06 |
| **Relates to** | extends ADR-0021 (a conflict between records is the question) and ADR-0031 (records outrank principles) |
| **Enforced in** | `SKILL.md` § Narrow before you frame · `question-template.md` `Tension:` · `resources/fresh-reviewer.md` |

> **Lens** — Two applicable lenses pointing opposite ways mean the value system is in tension. Name the conflict in
> the question and queue resolving it as its own decision, so the tension does not persist.

## Problem

### Symptom

ADR-0031 let a repository record outrank a principle and named the conflict, but left the tension in place. Two
principles, or two records, that disagree had no rule at all.

### Pain point

The maintainer, on whether principles conflict: "This is a good check to include whilst doing due dilligence and
worth raising, when decisions conflict. This shows a lack of alignment or coherence. This is another issue that
should be resolved so the value system is not in tension."

## Decision

### The lens

- **Given** — a value system assembled from records, principles and feedback written at different times
- **We prefer** — raising every conflict between applicable lenses and queueing its resolution, over silently
  applying a precedence rule
- **Because** — a conflict shows the value system is incoherent, and resolving it once settles every later question
  of its kind
- **Unless** — the two lenses only appear to conflict because one's `Given` no longer holds; that is ADR-0037's case

### In practice

- The coherence check runs while narrowing, over every applicable lens.
- For the current question a specific record still outranks a principle; two records or two principles have no
  default winner.
- The question's `Tension:` line names each conflict; resolving it is queued and usually outranks the question.
- The fresh-context reviewer checks that no cited lenses conflict without being named.

## Consequences

### Pros

- Incoherence in the value system surfaces as soon as a question exposes it.

### Cons

- A question can be preceded by a decision about the value system itself.
