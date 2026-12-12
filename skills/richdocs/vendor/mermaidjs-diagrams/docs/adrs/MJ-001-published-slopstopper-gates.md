---
type: Architecture Decision
schemaVersion: 2
title: every diagram gate runs from the published Slopstopper CLI, unpinned
description: One published package runs every parse, complexity, contrast and prose check
tags: [tooling, gates]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/mermaidjs-diagrams/SKILL.md
  - skills/mermaidjs-diagrams/resources/contrast_tooling.md
  - skills/mermaidjs-diagrams/scripts/package.json
---

# MJ-001: every diagram gate runs from the published Slopstopper CLI, unpinned

## Relates to

- [MJ-002](MJ-002-score-rendered-surfaces.md) (what the contrast policy scores).
- [MJ-003](MJ-003-pair-calculator-stays.md) (the checks it leaves to the calculator).

## Decision

### The lens

#### Given

The skill once carried its own complexity and contrast scripts.
They were extracted into a tested, published package, now `@jpeakai/remark-lint-slopstopper`.
It parses the MermaidJS syntax in every Markdown Code Fence with Mermaid's own parsers and scores visual complexity.

It scores modelled text and connector contrast in light and dark, sequence diagrams included.
It also carries Markdown structure and prose policies, and its CLI loads every custom policy group.
A second local copy meant two gates that could disagree and every fix landing twice.

#### We prefer

`bunx @jpeakai/remark-lint-slopstopper`, with no version pinned, for every parse, complexity, contrast and prose check, on every document the skill authors or reviews.
No diagram gate lives in `scripts/`; a new diagram rule or fix belongs in the package.
The local install, locked by `bun.lock`, exists only so `design_profile.ts lint-config` can name the installed plugin's path.
Over a local gate, or a pinned version that falls behind the package's fixes.

#### Because

One gate cannot disagree with itself.
The package is versioned and tested on its own, so the skill takes its fixes as they publish.
Each capability moved to the package as it gained it, so nothing the skill needs stayed behind.

#### Unless

The package drops a capability the skill relies on, or a release breaks the gate.
Then that capability returns as a named local check until the package recovers it.

## Consequences

### Pros

- One command gates the structural and colour axes of every diagram.
- Gate fixes reach every caller without a change here.

### Cons

- The gate needs `bunx` and registry access to npmjs.org on first use.
- An unpinned gate can start failing on a new release with no change in the document.
- Slopstopper's CLI takes Markdown only, so a standalone `.mmd` file is wrapped in a Markdown Code Fence first.
