# ADR-007: Self-contained: vendor the mermaid toolchain, never reference sibling skills

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-007 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06; user adjudication |
| **Relates to** | refined by ADR-020 and ADR-025; supersedes in part ADR-002 |
| **Enforced in** | `SKILL.md`, `vendor/mermaidjs-diagrams/` |

## Decision

### The lens

#### Given

A companion shipped with an unparseable `mindmap` fence (quoted labels + `&amp;` entity gave 0 nodes); `md2html.py` passes fences through verbatim, so the breakage surfaced only in the browser.
A mermaid parse + contrast gate exists as prior art.
The first fix pointed richdocs at the sibling skill's scripts; the user overruled it: **richdocs must stand on its own; it must not rely on or be aware of sibling skills.**

#### We prefer

Vendor a wholesale copy of the mermaid toolchain at `vendor/mermaidjs-diagrams/` (scripts, tests, Makefile, resources; same vendoring posture as the stencil zip, ADR-003).
SKILL.md mandates running the *vendored* `mermaid_complexity.ts` + `mermaid_contrast.ts` on the source markdown before `md2html.py`; non-zero exit is a blocker.
All cross-skill links in SKILL.md and `resources/*.md` were removed. The case is in `resources/learned/mermaid-syntax-gate.md`.
Maintainer docs may name the upstream for provenance; runtime surfaces (SKILL.md, resources) must not.

Refresh procedure: re-vendor wholesale with `rsync -a --exclude node_modules --exclude '.*cache*'` from the upstream skill dir, then `mv SKILL.md mermaidjs-diagrams.md` inside the copy, repoint the links upstream wrote to it, and `sed` every remaining mention in `resources/**`.
Re-run `bun install --frozen-lockfile` and `make -C …/vendor/mermaidjs-diagrams/scripts test-cov`. Never cherry-pick individual files.

Over linking to, invoking, or instructing the agent to read a sibling skill's files.

#### Because

Self-containment outranks the never-duplicate rule for anything richdocs *operates with*.
When richdocs needs a capability that lives in another skill, vendor a wholesale copy into `vendor/`.

#### Unless

The capability is a versioned, published package rather than another skill's files (ADR-025).

## Consequences

### Pros

- richdocs works wherever it is copied, with no sibling skill present.

### Cons

- About 1.5 MB duplicated; drift from upstream is accepted and managed by re-vendoring.
- The gate needs `bun` and `bun install --cwd vendor/mermaidjs-diagrams/scripts --frozen-lockfile` once.
