# ADR-0025 — An adversarial pass runs before the five-question check

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a colour-defaults decision session, 2026-12-03 (issue #62) |
| **Relates to** | extends ADR-0007: a second gate, run first, that grades the options rather than the surface |
| **Enforced in** | `SKILL.md` step 4.4 |

> **Lens** — Before grading how a question reads, challenge whether it deserves to be asked. Every option must earn
> the user's attention, and the question's premise must be verified, not assumed.

## Problem

### Symptom

No one asked whether each option deserved the user's attention, or whether the question needed asking at all. An
earlier question in the same session had a wrong premise; the maintainer had asked for scepticism of default
premises, and the next question still went unchallenged.

### Pain point

The maintainer's words, which become the gate:

- "Are these actually the best options worthy of my consideration?"
- "Does this question even need to be asked given our existing ADRs as a value system?"
- "Have I done a reasonable amount of due dilligence researching the options?"
- "Have I framed the question and the options with enough information that someone coming in cold can follow the
  decision being asked?"

The five-question check grades the answer surface; it never asks whether the options or the premise are sound.

## Decision

### The lens

- **Given** — a composed question about to be checked and sent
- **We prefer** — an adversarial pass over the options and the premise, run before the five-question check, over
  grading the surface alone
- **Because** — a well-formed question about the wrong options, or on a false premise, passes the surface checks and
  still wastes the user's attention
- **Unless** — never; this one is unconditional

### In practice

- Run the four maintainer questions, plus "Is the premise verified rather than assumed?", as the agent, before the
  five-question check.
- A "no" means returning to narrowing or research, not rewording.

## Consequences

### Pros

- Weak options and false premises are caught before the user sees them.

### Cons

- A second gate adds a pass to every question, and it can send a nearly finished question back to research.
