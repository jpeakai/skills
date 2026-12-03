# ADR-031: the default is a compiled design profile

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-02; superseded in part |
| **Provenance** | ADR-031 in the richdocs ADR log (resources/adr-log.md), 2026-11-02 |
| **Relates to** | relates to design-profiles DT-033 (stock means Mermaid v12+); superseded in part by ADR-041 (the matching DTCG tokens) and ADR-042 (the fallback is the built-in osakanights theme.css); supersedes in part ADR-028 |
| **Enforced in** | `scripts/md2html.py`, root `Makefile` `profile-themes` |

## Decision

### The lens

#### Given

ADR-028 kept a manually maintained default-theme fallback beside the compiled profiles.

#### We prefer

Prefer the selected or project-default design profile, otherwise load prebuilt `themes/osakanights/themes.css` and matching DTCG tokens.
Preserve explicit named-theme and raw-token choices.
Root `make profile-themes` compiles the fallback through the design-profiles CLI.
Map baked Mermaid variables onto `base`, and rerender source when mode changes.
Adapt the generated CSS dark selector to the viewer's `data-theme` provider.
Category, shade, compound, entity and sequence advice delegates to the vendored profile-driven guide.
Over a manually maintained default theme.

#### Because

Consume compiled profile values rather than maintaining a second palette authority.

#### Unless

The compiled profile cannot express a value the default needs.

## Consequences

### Pros

- The default and the producer's output cannot drift.

### Cons

- The prebuilt fallback must be recompiled when curation changes.
