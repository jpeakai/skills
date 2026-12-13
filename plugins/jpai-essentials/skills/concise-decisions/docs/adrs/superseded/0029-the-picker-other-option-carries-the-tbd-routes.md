---
type: Architecture Decision
schemaVersion: 2
title: In the picker, the `Other:` option carries the TBD routes
description: One slot for every answer that is not a listed option keeps room for three real options
tags: [routes, harnesses]
status: superseded by ADR-0047
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/resources/harnesses/claude-code.md
  - skills/concise-decisions/resources/tbd-routes.md
---

# ADR-0029: In the picker, the `Other:` option carries the TBD routes

## Relates to

- Extends [ADR-0003](../0003-tbd-route-family-defer-is-partial-decision.md): the route family keeps one option, now labelled to satisfy the harness hook.
- Superseded by [ADR-0047](../0047-pick-and-reason-arrive-together.md) (the typed row carries the routes).

## Decision

### The lens

#### Given

A picker limited to four options and a hook that requires one labelled `Other:`.

The adapter put the TBD route in the fourth picker slot, while a PreToolUse hook demands an explicit `Other:` option.
Satisfying both forced two real options, TBD and `Other`, which crowded out a third real option.

A third real option was lost to layout, not to judgement.
The route family already includes `other`, so two slots were spent on one kind of answer: "none of the listed options".

#### We prefer

One `Other:` option whose preview lists the TBD routes, over separate TBD and `Other` options.

When the harness demands an explicit `Other:` option, let it carry the TBD routes.
One slot for every answer that is not a listed option keeps room for three real options.

- The fourth option's label begins `Other:` and names both uses, for example `Other: not a decision yet, or a different answer`.
- Its preview lists every route with its meaning, `other` included; the annotation names the route.

#### Because

Both mean "not one of the listed options"; merging them keeps three slots for real options.

#### Unless

The harness drops the `Other:` requirement; the label may then return to "Not a decision yet".

## Consequences

### Pros

- Questions keep up to three real options under the hook.

### Cons

- The label is longer, and the user must read the preview to see that routes live there.
