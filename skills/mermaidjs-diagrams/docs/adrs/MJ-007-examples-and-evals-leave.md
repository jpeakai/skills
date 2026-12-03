# MJ-007: worked examples are Slopstopper's; the local gallery, Iconify catalogue and evals leave the skill

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Reset of the mermaidjs-diagrams decision log, 2026-12-03; consolidates the gallery, Iconify and evals clauses of ADR-011 |
| **Relates to** | MJ-001 (the package that now owns the examples), MJ-006 (the render wrapper that left at the same time) |
| **Enforced in** | `SKILL.md` |

## Decision

### The lens

#### Given

Slopstopper publishes an examples harness: each Mermaid family has an original and a repaired diagram, measured in both themes.
The skill kept its own examples gallery with a README generator, an unused Iconify catalogue, and an eval suite being rewritten elsewhere.

#### We prefer

Pointing agents at Slopstopper's published `examples/` and rules reference, described generically and never by a local path.
The gallery, its generator, the Iconify catalogue and `evals/` stay out of the skill.
Over a local gallery that duplicates the package's and drifts from its rules.

#### Because

The examples belong beside the rules they illustrate, where the package tests them.
An unused resource costs every reader attention for nothing.

#### Unless

The skill needs an example the package cannot host, such as one tied to a design profile.

## Consequences

### Pros

- One set of worked examples, kept in step with the rules.

### Cons

- Examples need network access to read.
- The skill has no eval suite until the rewrite lands.
