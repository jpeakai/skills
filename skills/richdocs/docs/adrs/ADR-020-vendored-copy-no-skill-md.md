# ADR-020: a vendored copy carries no `SKILL.md`

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-09 |
| **Provenance** | ADR-020 in the richdocs ADR log (resources/adr-log.md), 2026-09-09 |
| **Relates to** | refines ADR-007 |
| **Enforced in** | `vendor/mermaidjs-diagrams/` |

## Decision

### The lens

#### Given

The packs failed marketplace validation.
A harness registers every `SKILL.md` beneath a plugin as a skill, so the vendored `mermaidjs-diagrams/SKILL.md` declared the name `mermaidjs-diagrams` a second time, and the whole `jpai-essentials` plugin was rejected as a duplicate.
Vendoring was correct; keeping upstream's filename was not.

#### We prefer

On the way in, upstream's `SKILL.md` is renamed to `<name>.md`, here `vendor/mermaidjs-diagrams/mermaidjs-diagrams.md`.
Every relative link that resolved to it is repointed, in the copy and in the richdocs surfaces that cite it, and so is every mention left in the copy's own runtime surfaces (`resources/**`): a run must not be told to open a file that is not there.
Its provenance documents (`README.md`, `CLAUDE.md`) keep upstream's wording, because they are addressed to whoever edits upstream, where the file really is `SKILL.md`.
Over keeping upstream's `SKILL.md` filename in the copy.

#### Because

A directory a harness scans holds exactly one registrable entrypoint.
Anything copied in for self-containment gets its entrypoint demoted to a plain document, because self-containment must not cost the right to be installed.

#### Unless

Harnesses stop registering nested `SKILL.md` files as skills.

## Consequences

### Pros

- `uv run scripts/validate_plugins.py` asserts no `SKILL.md` survives below a composed skill's root, so a forgotten rename fails in CI, not at the marketplace.

### Cons

- The copy is no longer byte-identical to upstream, so the refresh is rsync plus a scripted rename.
