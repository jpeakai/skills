# design-profiles: maintainer guide

The only producer of design profiles.
`richdocs` and `mermaidjs-diagrams` consume them.
The decisions this skill implements are the DT-NNN records in [docs/adrs/](docs/adrs/README.md); together they describe the current design.
Read them before changing a rule.
Dev loop:

```bash
make -C skills/design-profiles/scripts fix   # mutate: format + lint-fix
make -C skills/design-profiles/scripts ci    # gate: must exit 0 before handoff
```

## File map

| File | Role |
|------|------|
| `SKILL.md` | agent operating manual: route by intent, commands, the seed, rules |
| `scripts/profiles.ts` | colour maths, the `Curator` (every derivation, DT-009 to DT-018, DT-022, DT-023, DT-026 and DT-027), contrast and colour-vision reports, and the CLI |
| `scripts/construction.ts` | the seed → theme construction from a build's lineage (each Value's `inputs`): per-mode built colours and the grouped Sankey. richdocs vendors it with the other runtime modules; keep its JSON shape stable |
| `scripts/seed_css.ts` | seed.css parser and theme.css writer (DT-002, DT-003); `build_theme` runs one build in memory |
| `scripts/profile_resolver.ts` | the five-tier lookup, `.default-profile`, and `read_theme`, the theme.css reader consumers port (DT-001) |
| `scripts/shadcn.ts` | the network adapter for `init --preset`; the only module that imports a package (DT-006, DT-020) |
| `scripts/shadcn_profile.ts` | a resolved preset snapshot written as a seed.css of stated values, offline (DT-006) |
| `scripts/testdata/shadcn-preset.json` | a resolved preset snapshot, so preset tests run offline |
| `scripts/testdata/exact-brands.json` | osakanights and v2ai colours per variable per mode, which a build must reproduce (DT-019) |
| `scripts/testdata/mermaid-12.4-colour-keys.json` | every colour variable of Mermaid 12.4's `redux-color`, `redux-dark-color` and `base` themes, read from its source (DT-018, DT-022) |
| `resources/examples/<brand>/seed.css` | the five shipped brands; osakanights and v2ai exact, the other three test the defaults (DT-019, DT-021) |
| `resources/examples/enterprises/<brand>/seed.css` | seven unofficial likenesses of public enterprise brands, which test how far a seed can state a brand (DT-028) |

## Invariants

- **Two files, nothing between.**
  seed.css in, theme.css out; curation keeps its model in memory for one build (DT-002).
- **One vocabulary.**
  Role keys in code, seeds, tests and theme.css are the theme.css variable names (DT-007).
  Add no translation table.
- **Stated values are kept verbatim** and feed every later derivation (DT-005).
  `Curator.set` checks the seed before running a rule.
- **Order is dependency order.**
  A rule reads only roles derived before it.
  `Curator.run` lists the stages.
- **Keep full colour precision.**
  Coordinates computed in OKLCH are written as `oklch()` unrounded (DT-009).
  Coordinates converted from a stated sRGB colour, and values derived from them, are written as hex, so Node and Bun build byte-identical files.
- **Every surface is a block of variables in `Curator.surfaces`,** never logic in a consumer (DT-017).
  Set every key a library would otherwise derive.
- **Defaults are records.**
  Every constant lives in `DEFAULTS` with the record that derives it.
  Change a default only through its record.
- **Runtime modules use Node's standard library** and erasable TypeScript, with `.ts` import specifiers (DT-020).
  Only `shadcn.ts` imports a package.

## Changing the resolver

1. Edit `scripts/profile_resolver.ts` here and run the gate.
2. Port the change to each consumer's reader (richdocs and mermaidjs-diagrams), then re-vendor mermaidjs-diagrams into richdocs per its own decision record.
3. Run `make ci` at the repo root.

## richdocs runs the construction command

richdocs' showcase runs `profiles.ts construction SEED.css` from this skill, installed beside it, to build each brand's Theme Construction (richdocs RD-024).
Keep the command's JSON shape stable, or change the showcase in the same change.

## Changing the examples

osakanights and v2ai state whatever makes them render exactly as the brands do; `seed_css.test.ts` holds them to `testdata/exact-brands.json`.
When either brand changes on purpose, update its seed and regenerate the fixture from a reviewed build.
fernline, freshgreens and locomotif state only their colour, fonts, radius and layout; a test keeps it that way.

## Changing the enterprise examples

Each seed names the sites its values were observed on and the date.
Copy a value from the brand's own published stylesheet or guidelines, and name its step in a comment.
State no value a source does not show; leave it to the defaults.
The tests hold every enterprise seed to no contrast miss, stated ones included.
Fetch a web font's stylesheet with a `Referer` header before importing it, because some faces are refused outside their owner's sites.

## Known gotchas

- **Symptom: a profile's dark surfaces are all `#000000`.**
  A base lightness was carried over from HSL.
  Bases do not transfer between spaces; increments do (DT-010).
- **Symptom: a Mermaid diagram shows an off-brand colour.**
  A theme variable was left out, and Mermaid derived it from `primaryColor`.
  Check the key against `testdata/mermaid-12.4-colour-keys.json`.
- **Symptom: a published diagram's groups show Mermaid's own colours.**
  Mermaid drops arrays from MermaidJS Frontmatter, so `borderColorArray` can never colour groups.
  Colour each group with a `classDef` from `--mermaid-groupTint-NN` (DT-023).
- **Symptom: a published diagram draws in Times.**
  The font was under `themeVariables`, where Mermaid blanks values containing a hyphen.
  `fontFamily` belongs in the top-level config.
- **Symptom: a brand page draws in a fallback face and its other web font is missing too.**
  Google Fonts refuses the whole import when one family in it is restricted to its owner's sites.
  A request with no `Referer` still returns 200.
- **Symptom: `var(--x) names a variable that is neither derived before it nor stated`.**
  A stated value refers to a role curation derives later.
  State that role too, or refer to an earlier one.
