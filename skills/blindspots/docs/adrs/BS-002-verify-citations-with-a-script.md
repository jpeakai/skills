---
type: Architecture Decision
title: A bundled script verifies scholarly citations against arXiv and Crossref
description: Citations are checked deterministically against source metadata, and unverifiable ones are dropped and counted
tags: [blindspots, evidence]
status: accepted
accepted_on: 2026-12-09
provenance: Issue 79 requires every citation to be verified against its source, with arXiv and Crossref named, and unverifiable citations dropped and counted.
enforced_in:
  - skills/blindspots/SKILL.md
  - skills/blindspots/scripts/verify_citations.py
---

# BS-002: A bundled script verifies scholarly citations against arXiv and Crossref

## Decision

### The lens

#### Given

Research subagents are language models, and a model can produce a plausible citation that does not exist or misattributes a real one.
The arXiv API and Crossref answer, without a key, whether an identifier or title names a real work and who wrote it.

#### We prefer

Avoiding hallucination by doing due diligence deterministically.
A standard-library script that looks each citation up and checks its title and first author against the source.
The bibliography then uses the source's own metadata.
We prefer this over asking an agent to judge citations by reading search results.

#### Because

A deterministic check gives the same verdict every run and is tested offline.
Using the source's metadata in the bibliography removes the subagent's wording from it.
An outage raises instead of dropping citations, so a network fault is never mistaken for a fabricated reference.

#### Unless

A field's primary literature lives outside arXiv and Crossref; then add that index to the script rather than verifying by hand.

## Consequences

### Pros

- Fabricated and misattributed citations are dropped and counted.
- No dependencies beyond the Python standard library.

### Cons

- Web sources still need the agent to fetch and confirm the passage.
- arXiv's three second pause makes title searches slow for long lists.
