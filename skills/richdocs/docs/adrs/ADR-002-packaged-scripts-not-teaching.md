# ADR-002: Packaged scripts here; teaching patterns stay in the `cli` skill

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06; superseded in part |
| **Provenance** | ADR-002 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-007 (lateral links to the cli skill); refined by ADR-021 (a heading sidebar is not rung 4) |
| **Enforced in** | `scripts/md2html.py`, `resources/upgrade-recipes.md` |

## Decision

### The lens

#### Given

A doc can outgrow the companion (routing, sidebar, views).
The scope decision stands, while the lateral links from runtime surfaces to the `cli` skill were removed (ADR-007); richdocs surfaces no longer reference sibling skills.

#### We prefer

`richdocs` ships runnable, generic tools; its resources cover only what is new (stencil pack, block contract, serving, recipes).
A doc that outgrows the companion graduates to a full SPA build: see the fidelity ladder in `upgrade-recipes.md`.
Over growing the companion into an SPA.

#### Because

Before adding a feature to `md2html.py`'s template, ask "is this rung 4?"; if yes, it belongs in a standalone SPA project, not here.

#### Unless

A feature is derived wholly from the rendered document; then it is not rung 4 (ADR-021).

## Consequences

### Pros

- The companion stays a small, generic tool.

### Cons

- Docs needing routing or views must move to a separate SPA project.
