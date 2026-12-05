# ADR-0038 — Due diligence audits the Value System

| Field | Value |
|---|---|
| **Status** | Proposed · 2026-12-06 |
| **Provenance** | maintainer's ADR compliance theory, 2026-12-06 |
| **Relates to** | extends ADR-0008 (search before asking), ADR-0036 (Tension) and ADR-0031 (principles) |
| **Enforced in** | `SKILL.md` § Decision records · § Never |

> **Lens** — Every search of the records is an audit of the Value System. Flag ProposedNotAccepted records and
> Tension when found, never treat a Proposed record as a lens, and raise a Gap only for the ambiguity at hand.

## Problem

### Symptom

The record search read every record the same way, whatever its Status. A Proposed record that no human had accepted
could filter options or justify a pragmatic default, and nothing told the user it was waiting on them.

### Pain point

The maintainer's ADR compliance theory: "When `concise-decisions` is performing `Due Dilligence`, it is an event to
audit the `Value System`." "The above two events should identify and flag: `Tension`, `ProposedNotAccepted` ADRs."
"It does not make sense to proactively find all `Gaps` as we would flag everything in the universe that is
undecided. So a `Gap` is only raised in the context of a `Specific Ambiguity`."

## Decision

### The lens

- **Given** — a Value System of records and principles, some Proposed and some in Tension
- **We prefer** — flagging ProposedNotAccepted records and Tension at every search, over reading every record as an
  equal lens
- **Because** — only a human's explicit acceptance makes a decision part of the Value System, and each search is the
  cheapest moment to notice one that is waiting
- **Unless** — never; unconditional

### In practice

- A Proposed record settles nothing, filters nothing and does not count toward the pragmatic default.
- Each ProposedNotAccepted record is named with its path and the coaching reminder, verbatim.
- Tension is flagged per ADR-0036.
- Gaps are named only in a question's `Gap:` line, against that question's ambiguity.

## Consequences

### Pros

- Unaccepted decisions surface every time they would have mattered.

### Cons

- A repository with many Proposed records gets the same reminder on every search until they are accepted.
