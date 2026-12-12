# Richdocs decisions

One file per decision, `RD-NNN-slug.md`, in the shape of [TEMPLATE.md](TEMPLATE.md).
Together they describe the current design.
Check these before changing anything in richdocs or asking the maintainer to decide again.
An accepted decision is changed only by a new record that supersedes it, with links both ways.
A fully superseded record leaves the tree: its row stays, reserving the id, names its successor and links to the last commit that held it.

| Id | Decision | Status |
|---|---|---|
| [RD-001](RD-001-companion-not-replacement.md) | the Markdown is canonical; the HTML is a regenerable companion | Accepted, 2026-12-03 |
| [RD-002](RD-002-companion-stops-below-rung-4.md) | richdocs ships generic tools; a doc that needs routing or views graduates to its own SPA | Accepted, 2026-12-03 |
| [RD-003](RD-003-self-contained-vendoring.md) | richdocs is self-contained; it vendors what it operates with and never references sibling skills | Accepted, 2026-12-03; superseded in part |
| [RD-004](RD-004-vendored-stencil-zip.md) | the stencil pack is a vendored zip, loaded in memory | Accepted, 2026-12-03 |
| [RD-005](RD-005-pinned-cdn-lazy-loads.md) | JS libraries load from exact CDN pins, lazily, never vendored | Accepted, 2026-12-03 |
| [RD-006](RD-006-evals-deferred.md) | evals are deferred; the deterministic gate ships first | Accepted, 2026-12-03 |
| [RD-007](RD-007-generator-and-ui-build.md) | the generators hold no page source; the UI Build builds the viewer and the showcase | Accepted, 2026-12-03 |
| [RD-008](RD-008-authored-prose-global-standard.md) | authored prose follows a global-audience standard; rendered content stays verbatim | Accepted, 2026-12-03 |
| [RD-009](RD-009-worktree-aware-output-report.md) | the output report is worktree-aware and prints absolute paths | Accepted, 2026-12-03 |
| [RD-010](RD-010-one-theme-css-per-page.md) | every theme is one theme.css, the producer's build; chrome and canvases both read it | Accepted, 2026-12-03 |
| [RD-011](RD-011-theme-resolution-order.md) | a design profile is looked up first; a project override dir and the osakanights default back it | Accepted, 2026-12-03 |
| [RD-012](RD-012-reader-port-held-by-behaviour.md) | the Python profile reader is a port, held to the canonical reader by behaviour tests | Accepted, 2026-12-03 |
| [RD-013](RD-013-shadcn-roles-brand-colour-three-jobs.md) | themes read shadcn role names, the brand colour has three jobs, and `--rd-*` is refused | Accepted, 2026-12-03 |
| [RD-014](RD-014-producer-owns-contrast-gate.md) | design-profiles is the only contrast gate; richdocs runs none of its own | Accepted, 2026-12-03 |
| [RD-015](RD-015-one-categorical-palette.md) | one categorical palette, the profile's Golden Walk; a category is a slot | Accepted, 2026-12-03 |
| [RD-016](RD-016-built-in-brands.md) | five built-in brands; osakanights and v2ai render exactly, three scraped brands test the defaults | Accepted, 2026-12-03 |
| [RD-017](RD-017-unpinned-slopstopper-gate.md) | the source gate is unpinned Slopstopper, scored on the viewer's actual canvases | Accepted, 2026-12-03 |
| [RD-018](RD-018-deckgl-block-is-projection.md) | a 3D block is a projection, and a visual claim must carry its own referent | Accepted, 2026-12-03 |
| [RD-019](RD-019-opt-in-basemap-browser-data.md) | a map may opt into a real basemap; a page may compute its own data in-browser | Accepted, 2026-12-03 |
| [RD-020](RD-020-heading-sidebar-and-folds.md) | a heading sidebar and section folds are navigation, derived from the document | Accepted, 2026-12-03 |
| [RD-021](RD-021-diagrams-open-full-screen.md) | every diagram opens full screen and zooms deep; a plain wheel always scrolls the page | Accepted, 2026-12-03 |
| [RD-022](RD-022-showcase-gallery-or-single-brand.md) | a showcase is a gallery or a single brand, never a mixture; a brand switch keeps the mode | Accepted, 2026-12-03 |
| [RD-023](RD-023-showcase-visual-test-bench.md) | the showcase is the visual test bench for every theme and profile | Accepted, 2026-12-03 |
| [RD-024](RD-024-showcase-construction-from-seed.md) | the showcase builds each brand's theme construction from its seed.css with the installed design-profiles skill | Accepted, 2026-12-03 |

## Earlier numbering

Until 2026-12-03 this log used `ADR-NNN` ids, now retired so an old citation never names a different record.
Each old id links to its last version and names the record that now holds its decision.

| Old id | Now |
|---|---|
| [ADR-001](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-001-companion-not-replacement.md) | RD-001 |
| [ADR-002](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-002-packaged-scripts-not-teaching.md) | RD-002 |
| [ADR-003](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-003-vendored-stencil-zip.md) | RD-004 |
| [ADR-004](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-004-two-palette-brandpack.md) | RD-010 |
| [ADR-005](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-005-pinned-cdn-lazy-loads.md) | RD-005 |
| [ADR-006](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-006-evals-deferred.md) | RD-006 |
| [ADR-007](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-007-self-contained-vendor-mermaid.md) | RD-003 |
| [ADR-008](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-008-generator-holds-no-template.md) | RD-007 |
| [ADR-009](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-009-named-themes-are-directories.md) | RD-010 |
| [ADR-010](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-010-brandpack-paired-with-doc.md) | retired with the brandpack; see RD-010 |
| [ADR-011](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-011-gallery-or-single-brand.md) | RD-022 |
| [ADR-012](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-012-accent-has-three-jobs.md) | RD-013, RD-014 |
| [ADR-013](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-013-brand-ramps-schema-and-gate.md) | retired with the brandpack; the producer gates ramps (RD-010, RD-014) |
| [ADR-014](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-014-3d-block-is-projection.md) | RD-018 |
| [ADR-015](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-015-authored-prose-global-standard.md) | RD-008 |
| [ADR-016](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/_superseded/ADR-016-stylistic-identity-gate-waiver.md) | retired; no waiver mechanism remains (RD-014) |
| [ADR-017](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-017-opt-in-basemap-browser-data.md) | RD-019 |
| [ADR-018](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-018-project-theme-override-dir.md) | RD-011 |
| [ADR-019](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-019-worktree-aware-output-report.md) | RD-009 |
| [ADR-020](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-020-vendored-copy-no-skill-md.md) | RD-003 |
| [ADR-021](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-021-heading-sidebar-is-navigation.md) | RD-020 |
| [ADR-022](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-022-sidebar-article-folds-shared.md) | RD-020 |
| [ADR-023](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-023-one-categorical-palette-slots.md) | RD-015 |
| [ADR-024](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-024-diagrams-open-full-screen.md) | RD-021 |
| [ADR-025](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/_superseded/ADR-025-mermaid-gate-published-package.md) | retired; see RD-017 |
| [ADR-026](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/_superseded/ADR-026-lint-pinned-viewer-mermaid.md) | retired; see RD-017 |
| [ADR-027](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/_superseded/ADR-027-gate-scores-theme-surface.md) | retired; see RD-017 |
| [ADR-028](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-028-design-profile-read-first.md) | RD-011 |
| [ADR-029](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-029-readers-preserve-runtime-behaviour.md) | RD-012 |
| [ADR-030](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-030-one-native-lint-cli.md) | RD-017 |
| [ADR-031](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-031-default-compiled-design-profile.md) | RD-011 |
| [ADR-032](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-032-brand-switch-keeps-mode.md) | RD-022 |
| [ADR-033](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-033-shadcn-brandpack-role-names.md) | RD-013 |
| [ADR-034](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-034-viewer-built-by-ui-build.md) | RD-007 |
| [ADR-035](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-035-showcase-built-by-ui-build.md) | RD-007 |
| [ADR-036](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-036-brand-css-reads-shadcn.md) | RD-013 |
| [ADR-037](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-037-stated-choice-never-fails.md) | RD-014 (design-profiles reports a stated choice, never fails it) |
| [ADR-038](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-038-showcase-visual-test-bench.md) | RD-023 |
| [ADR-039](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-039-exact-brands-and-default-tests.md) | RD-016 |
| [ADR-040](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-040-golden-walk-categorical-palette.md) | RD-015 |
| [ADR-041](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-041-profile-read-as-theme-css.md) | RD-010, RD-011, RD-012 |
| [ADR-042](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-042-built-in-themes-are-prebuilt-theme-css.md) | RD-010, RD-014 |
| [ADR-043](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-043-gandalf-brand-retired.md) | RD-016 |
| [ADR-044](https://github.com/jpeakai/skills/blob/8ef0a44/skills/richdocs/docs/adrs/ADR-044-unpinned-slopstopper-gate.md) | RD-017 |
