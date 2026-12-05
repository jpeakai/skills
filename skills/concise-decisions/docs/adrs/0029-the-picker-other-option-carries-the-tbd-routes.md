# ADR-0029 — In the picker, the `Other:` option carries the TBD routes

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a design-defaults decision session, 2026-12-06 (issue #62, recurrence comment) |
| **Relates to** | extends ADR-0003: the route family keeps one option, now labelled to satisfy the harness hook |
| **Enforced in** | `harnesses/claude-code.md` · `tbd-routes.md` § Presenting the routes |

> **Lens** — When the harness demands an explicit `Other:` option, let it carry the TBD routes. One slot for every
> answer that is not a listed option keeps room for three real options.

## Problem

### Symptom

The adapter put the TBD route in the fourth picker slot, while a PreToolUse hook demands an explicit `Other:` option.
Satisfying both forced two real options, TBD and `Other`, which crowded out a third real option.

### Pain point

A third real option was lost to layout, not to judgement. The route family already includes `other`, so two slots
were spent on one kind of answer: "none of the listed options".

## Decision

### The lens

- **Given** — a picker limited to four options and a hook that requires one labelled `Other:`
- **We prefer** — one `Other:` option whose preview lists the TBD routes, over separate TBD and `Other` options
- **Because** — both mean "not one of the listed options"; merging them keeps three slots for real options
- **Unless** — the harness drops the `Other:` requirement; the label may then return to "Not a decision yet"

### In practice

- The fourth option's label begins `Other:` and names both uses, for example
  `Other: not a decision yet, or a different answer`.
- Its preview lists every route with its meaning, `other` included; the annotation names the route.

## Consequences

### Pros

- Questions keep up to three real options under the hook.

### Cons

- The label is longer, and the user must read the preview to see that routes live there.
