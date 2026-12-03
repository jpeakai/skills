# ADR-018: a project-local override dir supplies themes; the default brand is a named theme

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-018 in the richdocs ADR log (resources/adr-log.md), 2026-09-06; a user adjudication |
| **Relates to** | extends ADR-009 |
| **Enforced in** | `scripts/md2html.py`, `scripts/showcase.py` |

## Decision

### The lens

#### Given

Two asks arrived together.
(1) A plain `md2html.py DOC.md` rendered with the neutral `assets/design-tokens.json`, so the *default* output was unbranded; the user wanted the default to be a real theme (`osakanights`).
(2) A project needs to override or add themes without editing the skill's committed `resources/themes/`, which ADR-009 keeps as portable, symlink-free skill files.

#### We prefer

`DEFAULT_THEME = "osakanights"`, applied by a pure `resolve_brand()`: explicit `--theme` wins, else an explicit `--tokens` (the raw escape hatch, no `theme.css`), else `DEFAULT_THEME`.
`--tokens` defaults to `None` so "not passed" is detectable.
Theme lookup scans **two roots in precedence order** via `theme_search_dirs()`: the cwd-relative `PROJECT_THEMES_DIR = tmp/richdocs/theme/` (included only when it exists), then the built-in `THEMES_DIR`.
`available_themes()` and `load_theme()` take an injectable `project_dir` param so tests pass a real `tmp_path`, with no monkeypatch.
`showcase.py` imports both functions, so it inherits override-awareness.
Over an unbranded default, and over editing the skill's own themes per project.

#### Because

A *default* is a decision, not a neutral: pick the branded one and make the raw path an explicit opt-out, never the silent baseline.
When adding a project customisation point to a self-contained skill, make it an **optional, additive override dir** resolved by precedence (project → built-in): present, it degrades richer; absent, it degrades to fully self-contained, never a hard dependency on the project dir existing.

#### Unless

A project needs overrides committed with the skill rather than kept project-local.

## Consequences

### Pros

- ADR-009 portability is intact: with no override dir the search collapses to exactly `[THEMES_DIR]`.
- Overrides live under gitignored `tmp/`, project-local by design.

### Cons

- The symlink invariant guards `THEMES_DIR` only; the project dir sits outside the skill's portability contract.
