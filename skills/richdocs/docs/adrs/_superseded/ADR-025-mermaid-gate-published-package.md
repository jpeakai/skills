# ADR-025: the mermaid gate is a published package, not a vendored script

| Field | Value |
|---|---|
| **Status** | Superseded, 2026-10-15 |
| **Provenance** | ADR-025 in the richdocs ADR log (resources/adr-log.md), 2026-10-15 |
| **Relates to** | refines ADR-007; superseded by ADR-030 |
| **Enforced in** | `SKILL.md` |

## Decision

### The lens

#### Given

The vendored `mermaid_complexity.ts` and `mermaid_contrast.ts` were extracted upstream into `@jpeakai/mermaidjs-lint`, a published npm package with its own tests and rules reference.
Upstream marked the scripts deprecated.
ADR-007 forbids relying on a *sibling skill's* files; a published package is not one, in the same way the CDN libraries the companion loads are not.

#### We prefer

`SKILL.md` mandates `bunx @jpeakai/mermaidjs-lint SOURCE.md` before `md2html.py`; a non-zero exit is still a blocker.
One run covers parse, complexity and contrast.
`vendor/mermaidjs-diagrams/` stays, re-vendored wholesale per ADR-007, for the theming references and the render script.
Over the vendored, deprecated scripts.

#### Because

Self-containment means not depending on another skill's files.
A versioned, published package is a dependency like a pinned CDN library, and is preferred over a vendored copy of the same logic that has stopped being maintained.

#### Unless

The package stops being published or maintained.

## Consequences

### Pros

- One run covers parse, complexity and contrast.

### Cons

- The gate needs `bunx` or `npx` and registry access, which makes it Tier A.
- The parse failure is reported as `parse-diagram-unparseable` instead of `ParserFailure`.
- The vendored copy still carries the deprecated scripts, because ADR-007 forbids cherry-picking.
