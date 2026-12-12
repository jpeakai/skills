# ADR compliance theory

1. `ADRs` get `Proposed`
2. `ADRs` must get explicitly `Accepted` by a `Human`
3. Two or more `ADRs` with competing decisions are in `Tension`
4. `Resolving` `Open Ambiguity` often leads to asking a `Question`.
   (Whether if it is well framed or a good question is a whole other topic).
5. A `Question` could lead to a `Decision`.
6. A `Question` could lead to an `Answer` which is NOT a `Decision`.
   These are the TBD type `Answers`.
7. If the existing `ADRs` can not resolve a `Decision` to the `Question`, we have a `Gap` in our `ADRs`
8. The collective term for `ADRs` (and `Principles`) can be termed `Value System`.
9. A `Principle` is like an `ADR` but codified as a `principle-*` agent skill which is a portable `Decision` within a `Value System`.
10. When `concise-decisions` is performing `Due Dilligence`, it is an event to audit the `Value System`.
11. The `adr` skill's `coherence` mode, `ADR Coherence`, is the other event that audits the `Value System`; it runs the structural `ADR Validate` first.
12. The above two events should identify and flag: `Tension`, `NotAccepted` ADRs.
13. It does not make sense to proactively find all `Gaps` as we would flag everything in the universe that is undecided.
    So a `Gap` is only raised in the context of a `Specific Ambiguity`.
14. The `Given` / `Unless` clauses give permission for `ADRs` to be `Superseded` and the `Value System` to evolve.
15. `NotAccepted` is a form of non-compliance and a stronger way of building the system to force the human-in-the-loop accountability.

## Flagging NotAccepted

Flagging NotAccepted non-compliance is also a teaching and coaching moment.
Remind the user:

> AI can not be held liable for the acceptance of these decisions.
> Please read and explicitly Approve or amend the Decision.
