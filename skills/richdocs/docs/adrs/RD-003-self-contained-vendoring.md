---
type: Architecture Decision
schemaVersion: 2
title: richdocs is self-contained; it vendors what it operates with and never references sibling skills
description: What richdocs operates with is copied in, so it works alone
tags: [architecture, vendoring]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/SKILL.md
  - skills/richdocs/vendor/mermaidjs-diagrams/
---

# RD-003: richdocs is self-contained; it vendors what it operates with and never references sibling skills

## Relates to

- [RD-004](RD-004-vendored-stencil-zip.md) (the same posture for the stencil zip).
- [RD-017](RD-017-unpinned-slopstopper-gate.md) (the gate is a published package).
- [RD-024](RD-024-showcase-construction-from-seed.md) (the exempt showcase runs design-profiles for the theme construction).

## Decision

### The lens

#### Given

A companion once shipped an unparseable `mindmap` diagram in a Markdown Code Fence, and the first fix pointed richdocs at a sibling skill's scripts.
The user overruled it: **richdocs must stand on its own; it must not rely on or be aware of sibling skills.**
A harness registers every `SKILL.md` beneath a plugin as a skill.
So a vendored `SKILL.md` declared a second skill of the same name and the whole plugin was rejected as a duplicate.

#### We prefer

A wholesale copy of the Mermaid references at `vendor/mermaidjs-diagrams/` (resources, scripts, tests, Makefile), the same posture as the stencil zip (RD-004).
On the way in, upstream's `SKILL.md` becomes `mermaidjs-diagrams.md`, and every link and runtime mention that pointed at it is repointed.
The copy's origin documents keep upstream's wording.

Runtime surfaces (`SKILL.md`, `resources/`) carry no cross-skill links; maintainer docs may name the upstream as the copy's origin.
Refresh by re-vendoring wholesale (`rsync -a --exclude node_modules --exclude '.*cache*'`, the rename, then the copy's own test gate); never cherry-pick files.
Over linking to, invoking, or instructing the agent to read a sibling skill's files, or keeping upstream's `SKILL.md` filename in the copy.

#### Because

Self-containment outranks the never-duplicate rule for anything richdocs operates with.
A directory a harness scans holds exactly one registrable entrypoint, so anything copied in has its entrypoint demoted to a plain document.

#### Unless

The capability is a versioned, published package rather than another skill's files; then richdocs runs the package (RD-017).

The showcase is exempt: it is a visual regression check, not the main part of richdocs.
It may run the installed design-profiles skill (RD-024).
Rendering a document still uses only the `theme.css` that design-profiles outputs.

## Consequences

### Pros

- richdocs renders documents wherever it is copied, with no sibling skill present.
- The plugin validation asserts no `SKILL.md` survives below a composed skill's root, so a forgotten rename fails in CI.

### Cons

- About 1.5 MB duplicated; drift from upstream is accepted and managed by re-vendoring.
- The copy is not byte-identical to upstream, so the refresh is rsync plus a scripted rename.
