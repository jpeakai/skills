---
type: Architecture Decision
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

## Context

The maintainer's readability directives: the way the plain-text markdown reads as an indexed structure, as well as the rendered file, is critical for readability.
A column-wrap inside a sentence severs one coherent thought across lines.
Sentences of ~25 words or fewer fit a screen naturally, so short sentences do the fitting that wrapping pretended to.
Dense multi-clause sentences raise unpacking cost and hurt ESL readers and translators; semicolon-delimited runs are a wall of text hiding a list.

## Decision

Structure.md rule 13 mandates semantic line breaks (one sentence per source line, never a mid-sentence wrap) instead of offering a column-wrap alternative.
prose_style.md gains two hard mechanics (sentence-per-line; no semicolon lists, promote to bullets) and the clause inequality.
That inequality is: (fewer clauses + more sentences) beats (more clauses + fewer sentences).

## Consequences

Write and restructure passes reflow existing wrapped prose to sentence-per-line as a shape-only change; diffs become one-thought-sized.
Delivered as `scripts/prose_gates.ts` (mdast-based per the parser research: code and tables exempt by construction), run as audit step 1b with findings at the `confirmed-by-execution` tier.

## Lens

Author for two renderings at once: the terminal reader of the raw file and the browser reader of the rendered file.
A rule that only serves one of them is half a rule.
