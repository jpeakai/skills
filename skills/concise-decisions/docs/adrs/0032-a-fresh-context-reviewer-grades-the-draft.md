# ADR-0032 — A fresh-context reviewer grades the draft

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer instruction after the concise-decisions literature review, 2026-12-06 |
| **Relates to** | extends ADR-0007 and ADR-0025: the same two gates, run by a reader who did not draft the question |
| **Enforced in** | `SKILL.md` step 4.4 · § Resources · § Never · `resources/fresh-reviewer.md` |

> **Lens** — The drafter cannot read its own question cold. A reviewer that shares none of the drafting context runs
> the adversarial pass and the five-question check, and the drafter acts on its verdicts.

## Problem

### Symptom

Step 4.4 asked the drafting agent to read its own question "as the user, coming in cold". The agent still holds
everything it researched, so gaps in the briefing are filled from memory and the checks pass. The issue #62 failures
all passed the agent's own five checks.

### Pain point

The literature review found self-grading to be the weakest check the skill runs: models do not reliably correct
their own reasoning without outside feedback, and they rate their own output higher. The maintainer, on the proposal
to have a fresh subagent run the checks: "subagent for the adversarial five question check is a good idea. go ahead."

## Decision

### The lens

- **Given** — a drafter that cannot forget its context, and a harness that can spawn a subagent with none of it
- **We prefer** — a fresh-context reviewer that runs both gates and returns evidence per check, over the drafter
  grading itself
- **Because** — a cold read is only cold when the reader lacks the context, and an outside verdict catches what
  self-correction misses
- **Unless** — the harness cannot spawn a subagent; the question then says it is unreviewed, so the self-graded
  checks are visible rather than hidden

### In practice

- One reviewer per draft, given only the question as the user sees it and the repository root.
- The adversarial pass may read records; the five-question check reads the surface alone.
- Every verdict carries one line of evidence, and the reviewer names the claim that would flip the recommendation.
- A revised draft gets a new reviewer, never one that has seen its earlier verdicts.
- The drafter overrules a verdict only with evidence the reviewer lacked, and says so above the question.

## Consequences

### Pros

- The checks grade what the user will actually see, and the flip claim surfaces the recommendation's weakest point.

### Cons

- Each question costs a subagent call, and a revision costs another.
