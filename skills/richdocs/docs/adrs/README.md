# Richdocs decisions

One file per decision, `ADR-NNN-slug.md`, in the shape of [TEMPLATE.md](TEMPLATE.md).
Check these before changing anything in richdocs or asking the maintainer to decide again.
An accepted decision is changed only by a new record that supersedes it, with links both ways.
A fully superseded record moves to [_superseded/](_superseded/README.md), which says what replaced it and why.
Record numbers are unchanged from the original logs, so existing ADR-NNN citations still resolve.

| Id | Decision | Status |
|---|---|---|
| [ADR-001](ADR-001-companion-not-replacement.md) | Companion, not replacement | Accepted, 2026-09-06 |
| [ADR-002](ADR-002-packaged-scripts-not-teaching.md) | Packaged scripts here; teaching patterns stay in the `cli` skill | Accepted, 2026-09-06; superseded in part |
| [ADR-003](ADR-003-vendored-stencil-zip.md) | Vendored stencil zip, loaded in memory | Accepted, 2026-09-06 |
| [ADR-004](ADR-004-two-palette-brandpack.md) | Two-palette brandpack (chrome CSS vars + canvas JS palette) | Accepted, 2026-09-06; superseded in part |
| [ADR-005](ADR-005-pinned-cdn-lazy-loads.md) | Pinned CDN, lazy canvas loads, no vendoring of JS libs | Accepted, 2026-09-06 |
| [ADR-006](ADR-006-evals-deferred.md) | Evals deferred | Accepted, 2026-09-06 |
| [ADR-007](ADR-007-self-contained-vendor-mermaid.md) | Self-contained: vendor the mermaid toolchain, never reference sibling skills | Accepted, 2026-09-06 |
| [ADR-008](ADR-008-generator-holds-no-template.md) | The generator holds no template; `assets/viewer.*` is the page | Accepted, 2026-09-06; superseded in part |
| [ADR-009](ADR-009-named-themes-are-directories.md) | Named themes are a directory, and `theme.css` is part of the contract | Accepted, 2026-09-06; superseded in part |
| [ADR-010](ADR-010-brandpack-paired-with-doc.md) | The brandpack is paired with the doc, not with the output directory | Accepted, 2026-09-06; superseded in part |
| [ADR-011](ADR-011-gallery-or-single-brand.md) | A showcase is a gallery OR a single brand, never a mixture | Accepted, 2026-09-06; superseded in part |
| [ADR-012](ADR-012-accent-has-three-jobs.md) | `accent` has three jobs; a gate checks the pairings CSS actually renders | Accepted, 2026-09-06; superseded in part |
| [ADR-013](ADR-013-brand-ramps-schema-and-gate.md) | If a brand ships a ramp, the schema must hold it and the gate must check it | Accepted, 2026-09-06; superseded in part |
| [ADR-014](ADR-014-3d-block-is-projection.md) | a 3D block is a projection, and a visual claim must carry its own referent | Accepted, 2026-09-06 |
| [ADR-015](ADR-015-authored-prose-global-standard.md) | authored prose follows a global-audience standard; rendered content stays verbatim | Accepted, 2026-09-06 |
| [ADR-016](_superseded/ADR-016-stylistic-identity-gate-waiver.md) | a stated stylistic identity waives a gate via an explicit per-theme waiver | Superseded, 2026-09-06 |
| [ADR-017](ADR-017-opt-in-basemap-browser-data.md) | a map may opt into a real basemap; a page may compute its own data in-browser | Accepted, 2026-09-06 |
| [ADR-018](ADR-018-project-theme-override-dir.md) | a project-local override dir supplies themes; the default brand is a named theme | Accepted, 2026-09-06 |
| [ADR-019](ADR-019-worktree-aware-output-report.md) | the output report is worktree-aware and prints absolute paths | Accepted, 2026-09-06 |
| [ADR-020](ADR-020-vendored-copy-no-skill-md.md) | a vendored copy carries no `SKILL.md` | Accepted, 2026-09-09 |
| [ADR-021](ADR-021-heading-sidebar-is-navigation.md) | a heading sidebar is navigation, not rung 4 | Accepted, 2026-09-24 |
| [ADR-022](ADR-022-sidebar-article-folds-shared.md) | the sidebar folds, the article folds, and the showcase shares both | Accepted, 2026-09-29 |
| [ADR-023](ADR-023-one-categorical-palette-slots.md) | one categorical palette; a category is a slot | Accepted, 2026-09-29 |
| [ADR-024](ADR-024-diagrams-open-full-screen.md) | every diagram opens full screen and zooms deep | Accepted, 2026-09-29 |
| [ADR-025](_superseded/ADR-025-mermaid-gate-published-package.md) | the mermaid gate is a published package, not a vendored script | Superseded, 2026-10-15 |
| [ADR-026](ADR-026-lint-pinned-viewer-mermaid.md) | the lint is pinned, and the viewer loads the lint's Mermaid | Accepted, 2026-10-16; superseded in part |
| [ADR-027](ADR-027-gate-scores-theme-surface.md) | the gate scores a diagram on the theme's surface | Accepted, 2026-10-16; superseded in part |
| [ADR-028](ADR-028-design-profile-read-first.md) | a design profile is read first; the built-in themes are the fallback | Accepted, 2026-10-17; superseded in part |
| [ADR-029](ADR-029-readers-preserve-runtime-behaviour.md) | consumer readers preserve behaviour across runtimes | Accepted, 2026-11-02; superseded in part |
| [ADR-030](ADR-030-one-native-lint-cli.md) | one native source lint CLI | Accepted, 2026-11-02; superseded in part |
| [ADR-031](ADR-031-default-compiled-design-profile.md) | the default is a compiled design profile | Accepted, 2026-11-02; superseded in part |
| [ADR-032](ADR-032-brand-switch-keeps-mode.md) | a brand switch keeps the viewer's mode | Accepted, 2026-11-03 |
| [ADR-033](ADR-033-shadcn-brandpack-role-names.md) | brandpack and CSS roles use shadcn names | Accepted, 2026-11-03; superseded in part |
| [ADR-034](ADR-034-viewer-built-by-ui-build.md) | the viewer page is built by the UI Build, not written by hand | Accepted, 2026-11-21; superseded in part |
| [ADR-035](ADR-035-showcase-built-by-ui-build.md) | the showcase is built by the UI Build, and the classic helpers retire | Accepted, 2026-11-30 |
| [ADR-036](ADR-036-brand-css-reads-shadcn.md) | brand CSS reads shadcn variables, and the `--rd-*` names retire | Accepted, 2026-12-01 |
| [ADR-037](ADR-037-stated-choice-never-fails.md) | a brand's stated choice is reported by a gate, never failed | Accepted, 2026-12-02 |
| [ADR-038](ADR-038-showcase-visual-test-bench.md) | the showcase is the visual test bench for every theme and profile | Accepted, 2026-12-02 |
| [ADR-039](ADR-039-exact-brands-and-default-tests.md) | osakanights and v2ai render exactly from their profiles; the scraped brands test the defaults | Accepted, 2026-12-02; superseded in part |
| [ADR-040](ADR-040-golden-walk-categorical-palette.md) | the categorical palette is the profile's Golden Walk, with five shades per colour | Accepted, 2026-12-02 |
| [ADR-041](ADR-041-profile-read-as-theme-css.md) | a design profile reaches richdocs as theme.css, never as design-tokens.json | Accepted, 2026-12-02 |
| [ADR-042](ADR-042-built-in-themes-are-prebuilt-theme-css.md) | every built-in theme is the producer's prebuilt theme.css, and the brandpack retires | Accepted, 2026-12-03 |
| [ADR-043](ADR-043-gandalf-brand-retired.md) | five built-in brands; the gandalf brand retires | Accepted, 2026-12-03 |
| [ADR-044](ADR-044-unpinned-slopstopper-gate.md) | the Mermaid gate is unpinned Slopstopper, and the legacy lint retires everywhere | Accepted, 2026-12-03 |
