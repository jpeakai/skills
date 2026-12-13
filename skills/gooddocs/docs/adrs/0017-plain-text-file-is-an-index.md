---
type: Architecture Decision
schemaVersion: 2
title: "The plain-text file is an index too; sentence-per-line, no mid-sentence wraps, no semicolon lists"
description: "One sentence per source line, and no semicolon lists"
tags: [gooddocs]
status: accepted
accepted_on: 2026-08
enforced_in:
  - skills/gooddocs/resources/structure.md
  - skills/gooddocs/resources/prose_style.md
---

# ADR-17: The plain-text file is an index too; sentence-per-line, no mid-sentence wraps, no semicolon lists

## Decision

### The lens

#### Given

The maintainer's readability directives treat the plain-text markdown as an indexed structure, as critical for readability as the rendered file.
A column-wrap inside a sentence severs one coherent thought across lines.
Dense multi-clause sentences raise unpacking cost and hurt ESL readers and translators.
Semicolon-delimited runs are a wall of text hiding a list.

#### We prefer

Semantic line breaks (one sentence per source line, never a mid-sentence wrap), over a column-wrap alternative.
`structure.md` rule 13 mandates them.
prose_style.md gains two hard mechanics (sentence-per-line; no semicolon lists, promote to bullets) and the clause inequality.
That inequality is: (fewer clauses + more sentences) beats (more clauses + fewer sentences).

#### Because

Author for two renderings at once: the terminal reader of the raw file and the browser reader of the rendered file.
A rule that only serves one of them is half a rule.
Sentences of ~25 words or fewer fit a screen naturally, so short sentences do the fitting that wrapping pretended to.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Diffs become one-thought-sized.
- The rules are delivered as `scripts/prose_gates.ts` (mdast-based per the parser research: code and tables exempt by construction).
- The script runs as audit step 1b with findings at the `confirmed-by-execution` tier.

### Cons

- Write and restructure passes reflow existing wrapped prose to sentence-per-line as a shape-only change.
