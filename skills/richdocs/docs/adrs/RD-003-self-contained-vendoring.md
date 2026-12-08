# RD-003: richdocs is self-contained; it vendors what it operates with and never references sibling skills

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03; superseded in part |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-007 (a user adjudication) and ADR-020, with the published-package exception from retired ADR-025 |
| **Relates to** | RD-004 (the same posture for the stencil zip), RD-017 (the gate is a published package); superseded in part by RD-024 (the showcase calls the installed design-profiles skill for the theme construction) |
| **Enforced in** | `SKILL.md`, `vendor/mermaidjs-diagrams/` |

## Decision

### The lens

#### Given

A companion once shipped an unparseable `mindmap` diagram in a Markdown Code Fence, and the first fix pointed richdocs at a sibling skill's scripts.
The user overruled it: **richdocs must stand on its own; it must not rely on or be aware of sibling skills.**
A harness registers every `SKILL.md` beneath a plugin as a skill, so a vendored `SKILL.md` declared a second skill of the same name and the whole plugin was rejected as a duplicate.

#### We prefer

A wholesale copy of the Mermaid references at `vendor/mermaidjs-diagrams/` (resources, scripts, tests, Makefile), the same posture as the stencil zip (RD-004).
On the way in, upstream's `SKILL.md` becomes `mermaidjs-diagrams.md`; every link and runtime mention that pointed at it is repointed, while the copy's provenance documents keep upstream's wording.
Runtime surfaces (`SKILL.md`, `resources/`) carry no cross-skill links; maintainer docs may name the upstream for provenance.
Refresh by re-vendoring wholesale (`rsync -a --exclude node_modules --exclude '.*cache*'`, the rename, then the copy's own test gate); never cherry-pick files.
Over linking to, invoking, or instructing the agent to read a sibling skill's files, or keeping upstream's `SKILL.md` filename in the copy.

#### Because

Self-containment outranks the never-duplicate rule for anything richdocs operates with.
A directory a harness scans holds exactly one registrable entrypoint, so anything copied in has its entrypoint demoted to a plain document.

#### Unless

The capability is a versioned, published package rather than another skill's files; then richdocs runs the package (RD-017).

## Consequences

### Pros

- richdocs works wherever it is copied, with no sibling skill present.
- The plugin validation asserts no `SKILL.md` survives below a composed skill's root, so a forgotten rename fails in CI.

### Cons

- About 1.5 MB duplicated; drift from upstream is accepted and managed by re-vendoring.
- The copy is not byte-identical to upstream, so the refresh is rsync plus a scripted rename.
