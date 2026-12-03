# ADR-006: Evals deferred

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-006 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | - |
| **Enforced in** | `scripts/Makefile` |

## Decision

### The lens

#### Given

This records deferred work.
The repo's then-current eval contract (since retired) defined a golden/eval harness; building it then would have doubled the initial scope.

#### We prefer

Ship v1 with the free deterministic gate only (`make ci`, at least 90% coverage).
Eval goldens (render a fixture doc headlessly, assert blocks render) are the first follow-up.
Over building the eval harness up front.

#### Because

The deterministic gate is free, and the eval harness would have doubled the scope.

#### Unless

The first regression slips past `ci` (likely a template/JS behaviour Python tests cannot see); that is the trigger to build the eval suite. Do not wait for a second.

## Consequences

### Pros

- v1 shipped at its intended scope.

### Cons

- Browser behaviour is not covered by `make ci`.
