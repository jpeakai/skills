# ADR-003: Vendored stencil zip, loaded in memory

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-003 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | - |
| **Enforced in** | `scripts/stencil.py`, `resources/stencil-library.md` |

## Decision

### The lens

#### Given

The tfs `diagrams` module proved the draw.io extraction; the user wants the icon library on hand without depending on the tools-tfs repo.
GitHub renders SVG; icons work in markdown *and* HTML.

#### We prefer

Copy `stencils.json.zip` + `NOTICE` into `assets/`; `stencil.py` unzips in memory (`io.BytesIO`, `functools.cache`), located relative to `__file__`.
The extractor script is *not* vendored; the refresh procedure is documented in `stencil-library.md`.
Over a runtime dependency on the source repo, or unzipping into the repo.

#### Because

It removes runtime coupling to tools-tfs.
When the pack needs new shapes, re-vendor the whole zip from the source extractor; never hand-edit entries or unzip into the repo.

#### Unless

The pack needs new shapes; then re-vendor the whole zip, never patch it.

## Consequences

### Pros

- No runtime coupling to tools-tfs.

### Cons

- About 3.4 MB in the repo (accepted).
- Re-extraction requires the source repo.
