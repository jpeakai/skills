# ADR-0024 — A visual decision is rendered before it is recommended

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a colour-defaults decision session, 2026-12-03, and its recurrence, 2026-12-06 (issue #62) |
| **Relates to** | extends ADR-0003 and ADR-0014: for a visual subject, `show` is part of the briefing, not only a route |
| **Enforced in** | `SKILL.md` § Research before you frame · § Never · `tbd-routes.md` § The routes |

> **Lens** — When the subject is something to look at, look at it first. Render every option on real data, then
> choose the recommendation, then ask.

## Problem

### Symptom

A recommendation was chosen from a rule's wording before anything was rendered; the rendering then favoured a
different option. In a later session, colour decisions were framed as tables of hex values, and `show` was offered as
a route the user had to request.

### Pain point

The maintainer: "I made it (the recommendation) before rendering anything", and later, "If I can[not] clearly make an
informed decision from cold face value it is a failure on YOU." A user cannot judge colours, borders or layouts from
their values, so a text-only visual question cannot pass check 1.

## Decision

### The lens

- **Given** — a decision whose outcome is seen: colours, layouts, diagrams, rendered output
- **We prefer** — one rendered artifact per option, made before the recommendation and linked from the briefing, over
  text previews with `show` as an optional route
- **Because** — the rendering is the evidence; a recommendation made before it is a guess that the rendering
  can overturn
- **Unless** — the decision is not visual, or its text preview already is the artifact (a command, a path, an output)

### In practice

- For a visual subject, render every option in its final context on real data before choosing the recommendation.
- The briefing links each artifact at a real path the user can open; the preview pane carries a card pointing to it.
- The `show` route remains for further renderings the user asks for after seeing these.

## Consequences

### Pros

- The recommendation follows the evidence the user will see.

### Cons

- Every visual question costs a rendering pass per option before it can be sent.
