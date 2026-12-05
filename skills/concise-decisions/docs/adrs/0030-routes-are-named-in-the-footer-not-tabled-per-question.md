# ADR-0030 — The TBD routes are named in the reply footer, not tabled in every question

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer review of the issue #62 change, 2026-12-06 |
| **Relates to** | partially supersedes ADR-0003 (the session feed "render as a table" clause) |
| **Enforced in** | `SKILL.md` step 4.3 row 8 · `question-template.md` · `tbd-routes.md` · `harnesses/session-feed.md` · `shapes/*.md` |

> **Lens** — A route the user rarely takes does not earn a section in every question. Name the routes in the footer
> line, and keep what each one does in the route resource.

## Problem

### Symptom

Every question carried a "TBD: answer without deciding" table of six routes, each with a per-decision "what happens
next" line. ADR-0003 already listed the cost: a section that most answers will not use.

### Pain point

The maintainer, reviewing the template: the TBD route table "does not need to be in the question template". The
table lengthened every briefing for an answer the user rarely gives, while the footer's route line already lets the
user give it.

## Decision

### The lens

- **Given** — a reply footer and a picker option that already name every route, and a resource that defines each one
- **We prefer** — naming the routes in the footer line only, over a per-question table of routes and next steps
- **Because** — the user can answer with a route from the footer alone; the table repeats it at the cost of length
- **Unless** — users start choosing routes without knowing what happens next; then a short per-route line returns

### In practice

- The template has no TBD section; the reply footer's route line names the routes.
- In a picker, the `Other:` option's preview card still lists each route with a one-line meaning (ADR-0029).
- What each route does stays single-sourced in `tbd-routes.md`; the agent acts on it when a route is chosen.
- Check 5 still holds: the footer and the `Other:` option are the way to answer without deciding.

## Consequences

### Pros

- Every briefing loses a six-row section the user rarely needs.

### Cons

- The per-decision specifics of a route (which experiment a `spike` would run) are no longer shown up front.
