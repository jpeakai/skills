---
type: Architecture Decision
schemaVersion: 2
title: A visual decision is rendered before it is recommended
description: When the subject is something to look at, look at it first
tags: [research]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/tbd-routes.md
---

# ADR-0024: A visual decision is rendered before it is recommended

## Relates to

- Extends [ADR-0003](0003-tbd-route-family-defer-is-partial-decision.md) and [ADR-0014](0014-previews-are-complete-outcomes-on-real-data.md): for a visual subject, `show` is part of the briefing, not only a route.

## Decision

### The lens

#### Given

A decision whose outcome is seen: colours, layouts, diagrams, rendered output.

A recommendation was chosen from a rule's wording before anything was rendered; the rendering then favoured a different option.
In a later session, colour decisions were framed as tables of hex values, and `show` was offered as a route the user had to request.

The maintainer: "I made it (the recommendation) before rendering anything".
And later:

```text
If I can[not] clearly make an informed decision from cold face value it is a failure on YOU.
```
A user cannot judge colours, borders or layouts from their values, so a text-only visual question cannot pass check 1.

#### We prefer

One rendered artifact per option, made before the recommendation and linked from the briefing, over text previews with `show` as an optional route.

When the subject is something to look at, look at it first.
Render every option on real data, then choose the recommendation, then ask.

- For a visual subject, render every option in its final context on real data before choosing the recommendation.
- The briefing links each artifact at a real path the user can open; the preview pane carries a card pointing to it.
- The `show` route remains for further renderings the user asks for after seeing these.

#### Because

The rendering is the evidence; a recommendation made before it is a guess that the rendering can overturn.

#### Unless

The decision is not visual, or its text preview already is the artifact (a command, a path, an output).

## Consequences

### Pros

- The recommendation follows the evidence the user will see.

### Cons

- Every visual question costs a rendering pass per option before it can be sent.
