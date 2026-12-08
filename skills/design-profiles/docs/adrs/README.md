# Design-profiles decisions

One file per decision, `DT-NNN-slug.md`, in the shape of [TEMPLATE.md](TEMPLATE.md). Together they describe the current design.
Check these before changing a curation rule or asking the maintainer to decide again.
An accepted decision is changed only by a new record that supersedes it, with links both ways.
Proposed records hold the derivations of the reasonable defaults, open for revisiting.

| Id | Decision | Status |
|---|---|---|
| [DT-001](DT-001-single-producer-shared-store.md) | design-profiles is the only producer, writing one shared store that every consumer reads | Accepted, 2026-12-02 |
| [DT-002](DT-002-seed-css-to-theme-css.md) | a profile is two files: seed.css in, theme.css out | Accepted, 2026-12-02 |
| [DT-003](DT-003-seed-css-format.md) | seed.css is a shadcn theme in miniature: :root, .dark, the cascade and pass-through | Accepted, 2026-12-02 |
| [DT-004](DT-004-one-colour-complete-seed.md) | one brand colour is a complete seed; reasonable defaults derive everything else | Accepted, 2026-12-02 |
| [DT-005](DT-005-seed-overrides-any-value.md) | a seed may state any final value; defaults never override taste | Accepted, 2026-12-02 |
| [DT-006](DT-006-preset-string-seed.md) | a shadcn/ui preset string is the other seed form | Accepted, 2026-12-02; superseded in part |
| [DT-007](DT-007-shadcn-superset-one-vocabulary.md) | theme.css is a shadcn/ui superset, and shadcn names are the only vocabulary | Accepted, 2026-12-02 |
| [DT-008](DT-008-defaults-maximise-contrast.md) | defaults maximise text contrast; a stated deviation is reported, never failed | Accepted, 2026-12-02 |
| [DT-009](DT-009-oklch-full-precision.md) | colour is computed in OKLCH at full precision and fitted to sRGB by reducing chroma only | Accepted, 2026-12-02 |
| [DT-010](DT-010-neutral-ramp-derivation.md) | neutrals follow the page and step to shadcn/ui's separation ratios | Accepted, 2026-12-03 |
| [DT-011](DT-011-border-derivation.md) | border is a text tint, solid in light and translucent in dark; border-strong is an opaque grey solved to 3:1 | Accepted, 2026-12-06 |
| [DT-012](DT-012-brand-roles-derivation.md) | brand roles are solved from the one colour so text on them and they on the ground stay legible | Accepted, 2026-12-06 |
| [DT-013](DT-013-status-colours-derivation.md) | status colours use conventional hues, solved to AA text contrast | Accepted, 2026-12-06 |
| [DT-014](DT-014-golden-walk-derivation.md) | the Golden Walk derives ten categorical roots from the brand fill | Proposed, 2026-12-02 |
| [DT-015](DT-015-categorical-shades-derivation.md) | each categorical root has five shades, from one reference ramp's ratios | Proposed, 2026-12-02 |
| [DT-016](DT-016-categorical-colour-general.md) | categorical colour is general: any set of categories takes the palette in order, on every surface | Accepted, 2026-12-02 |
| [DT-017](DT-017-every-surface-painted.md) | theme.css paints every rendering surface, setting each library's colours explicitly | Accepted, 2026-12-02 |
| [DT-018](DT-018-mermaid-v12-minimum.md) | Mermaid v12 is the minimum supported major version | Accepted, 2026-12-02; superseded in part |
| [DT-019](DT-019-exact-brands-test-defaults.md) | osakanights and v2ai must render exactly; the scraped brands test the defaults, all checked in the showcase | Accepted, 2026-12-02; superseded in part |
| [DT-020](DT-020-typescript-runtime.md) | the scripts are TypeScript, run directly by Node and Bun with no install step | Accepted, 2026-12-02 |
| [DT-021](DT-021-gandalf-example-retired.md) | three scraped brands test the defaults; the gandalf example retires | Accepted, 2026-12-03 |
| [DT-022](DT-022-mermaid-redux-colour-themes.md) | a profile paints Mermaid on the redux colour themes, every variable set | Accepted, 2026-12-04; superseded |
| [DT-023](DT-023-mermaid-fence-base-group-tints.md) | a profile paints Mermaid on base, all in the fence, with group tints for classDef | Accepted, 2026-12-04; superseded |
| [DT-024](DT-024-fence-leaves-mode-to-host.md) | a Mermaid fence leaves theme and text to the host, and carries the profile's tints | Accepted, 2026-12-04 |
| [DT-025](DT-025-flowchart-state-fences-draw-svg-labels.md) | flowchart and state fences draw SVG labels, so edge labels read in both modes | Accepted, 2026-12-04 |
| [DT-026](DT-026-diverging-ramp-limits.md) | diverging ramps span fixed lightness limits per mode | Accepted, 2026-12-06 |
| [DT-027](DT-027-stated-chart-ramp-stays-in-shadcn.md) | a stated chart ramp stays in shadcn's five variables; the walk is always brand-led | Accepted, 2026-12-06 |
| [DT-028](DT-028-fence-roles.md) | a profile builds fence roles that read in both modes, and a fence takes its colours from them | Proposed, 2026-12-09 |
