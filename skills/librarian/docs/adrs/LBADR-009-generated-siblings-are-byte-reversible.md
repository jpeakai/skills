---
type: Architecture Decision
schemaVersion: 2
title: "Machine-readable siblings are generated artifacts, and the index is byte-reversible"
description: "The YAML index must rebuild its Markdown source exactly"
tags: [librarian]
status: accepted
accepted_on: 2026-08-30
enforced_in:
  - skills/librarian/scripts/md2yaml.ts
  - skills/librarian/resources/structured_siblings.md
---

# LBADR-009: Machine-readable siblings are generated artifacts, and the index is byte-reversible

## Decision

### The lens

#### Given

Repos increasingly want their documentation *queried* (by scripts, CI gates, derived diagrams, and agents), not only read.
Two arrangements answer that: author records as YAML and generate the markdown, or keep markdown authoritative and generate a YAML index beside it.
Both create a second file per document.
Every existing smell would flag that file as duplication (M-class), and LBADR-001 forbids the librarian from judging it on content.

The motivator is concrete.
A corpus whose cross-references live in prose cannot be validated at all, so one-way references and drifted derived views survive indefinitely.

#### We prefer

Treating the arrangement as a **dialect line** (rung 3, LBADR-002), so either is compliant, over a finding against one of them.
Generated files are build artifacts: exempt from naming and placement smells, never findings, never hand-edited, and always carrying a banner naming their generator.
Adoption requires an **observable consumer**: a script, gate, or derived view that reads the records.
This mirrors the graduation-trigger rule (LBADR-007).

The indexer ships as a skill-owned script whose `--check` mode reconstructs the markdown and exits non-zero on any drift.

#### Because

When the skill generates a file from another file, the generator must be able to reproduce the source **byte-for-byte**.
That proof comes before the generated artifact is trusted.
A round trip that is merely "equivalent" is a reformatter wearing an indexer's clothes.
It will silently rewrite documents the skill promised never to touch.
Prove reversibility across the whole corpus, never a sample.

#### Unless

No observable consumer reads the records; then plain markdown is the correct answer and more structure is not an improvement.

## Consequences

### Pros

- Index mode mutates only generated paths: the first mutating mode that touches no source document.

### Cons

- The skill stops being prose-only and takes on the scripts contract (`make fix` / `make ci`, ≥90% coverage) and a bun toolchain.
- Prose-to-typed-relation conversion is inherently one-way and must be reported record-by-record before it runs (LBADR-005's loss-free bar applies to *meaning*, not just to files).
