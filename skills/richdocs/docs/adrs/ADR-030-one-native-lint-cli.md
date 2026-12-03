# ADR-030: one native source lint CLI

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-02; superseded in part |
| **Provenance** | ADR-030 in the richdocs ADR log (resources/adr-log.md), 2026-11-02 |
| **Relates to** | supersedes ADR-025; supersedes in part ADR-027; superseded in part by ADR-044 (the pinned version) |
| **Enforced in** | `SKILL.md`, `scripts/package.json` |

## Decision

### The lens

#### Given

Markdown structure, prose and Mermaid policies were checked by separate tools before rendering.

#### We prefer

Pinned `bunx @jpeakai/remark-lint-slopstopper@0.1.2` for Markdown structure, prose and Mermaid policies before rendering.
Generate native remark JSON with `--lint-config`, using the local installed plugin and actual diagram canvases.
Keep the package's Mermaid dependency aligned with the viewer.
Verify host overrides and border contrast separately; Slopstopper 0.1.2 does not certify them.
Its fixes apply to prose, not diagrams.
Over ADR-025's lint package and ADR-027's canvas-flag mechanism.

#### Because

Preserve supported coverage and state replacement limitations explicitly.

#### Unless

A later lint release stops covering a policy the old tools checked.

## Consequences

### Pros

- One CLI checks structure, prose and diagrams.

### Cons

- Host overrides and border contrast still need a separate check.
