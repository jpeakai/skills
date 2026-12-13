---
name: design-profiles
description: "Generate a shared design profile from one brand colour, a bare hue, a shipped example or a shadcn/ui preset code, or add one from a Design Profile Library on GitHub, such as owner/repo/path/name. A profile is two files: an authored seed.css and a built theme.css, a shadcn/ui superset with light and dark modes, a ten-root categorical palette with five shades each, and canvas variables for Plotly, Cytoscape, deck.gl, Mermaid 12 and draw.io. Use to create, add, tune, rebuild or select design profiles for richdocs and mermaidjs-diagrams. Runs as TypeScript under Node 22.18+ or Bun with no install; only a preset import needs the shadcn package, and only a library add needs git."
argument-hint: "init NAME --primary COLOUR | --brand-hue DEG | --example BRAND | --preset CODE [--force] | add OWNER/REPO/PATH/NAME[#REF] [--as NAME] [--force] | build [NAME... | SEED.css [--out THEME.css]] | status | set-default NAME | construction NAME|SEED.css [--out FILE]"
user-invocable: true
---

# design-profiles: one brand, every surface

A profile is two files in one shared store (DT-001, DT-002):

```text
.design-profiles/<name>/
  seed.css    authored: what the brand states
  theme.css   built: every variable, both modes, every surface; never edit it
```

`richdocs` and `mermaidjs-diagrams` look for a profile first and fall back to their own compiled theme.
They say which they used.

## Route by intent

| The user wants | Run |
|---|---|
| A profile from a brand's colour (scraped or given) | `init <name> --primary '#5c4295'`, then `build <name>` |
| A profile from a bare hue | `init <name> --brand-hue 295`, then `build <name>` |
| A shipped brand as a starting point | `init <name> --example osakanights`, then `build <name>` |
| A profile from a Design Profile Library on GitHub, given as `owner/repo/path/name` | `add owner/repo/path/name`; it builds too |
| A profile from a shadcn/ui preset code | `init <name> --preset b5cR4pgAc`, then `build <name>`; see [preset imports](resources/shadcn-presets.md) |
| To change any value | state it in `seed.css` under its theme.css name, then `build <name>` |
| To build one file outside the store | `build path/to/seed.css [--out path/to/theme.css]` |
| Every consumer to use a profile by default | `set-default <name>` |
| To see what exists and whether it is healthy | `status` |
| The seed → theme construction (built colours and Sankey) as JSON | `construction <name>` |

Every command runs from the project root.
`{SKILLS_ROOT}` is the absolute directory containing this installed skill's `design-profiles/` directory, under whichever harness installed it.
Determine it from the skill location the active harness supplies or the resolved path of this `SKILL.md`.
Verify `{SKILLS_ROOT}/design-profiles/SKILL.md` exists, then substitute the path before running a command.
Never pass the placeholder literally to a shell.

```bash
node {SKILLS_ROOT}/design-profiles/scripts/profiles.ts <command> [name ...] [--store DIR | --user]
```

Bun runs the same file: `bun {SKILLS_ROOT}/design-profiles/scripts/profiles.ts ...`.
`--store` defaults to `./.design-profiles`; `--user` uses `~/.design-profiles`.

Example, a profile from one colour, made the default for every consumer:

```bash
node {SKILLS_ROOT}/design-profiles/scripts/profiles.ts init acme --primary '#2266aa'
node {SKILLS_ROOT}/design-profiles/scripts/profiles.ts build acme
node {SKILLS_ROOT}/design-profiles/scripts/profiles.ts set-default acme
```

## Commands

| Command | Does |
|---|---|
| `init <name> --primary COLOUR` | writes a seed.css stating only `--primary` (hex, `oklch()` or `rgb()`) |
| `init <name> --brand-hue DEG` | writes a seed.css stating only `--brand-hue` (OKLCH degrees) |
| `init <name> --example BRAND` | copies a shipped seed: `fernline`, `freshgreens`, `locomotif`, `osakanights`, `v2ai` |
| `init <name> --preset CODE` | resolves a shadcn/ui preset once and writes its values as a seed.css |
| `add OWNER/REPO/PATH/NAME[#REF]` | copies the seed.css in that folder of a GitHub repository into the store and builds it (DT-028). `#REF` is a tag, branch or full commit SHA; `--as NAME` renames the profile. Git supplies the access, so a private repository works |
| `build [name ...]` | builds each store profile's seed.css into theme.css |
| `build SEED.css [--out THEME.css]` | builds one file; the output defaults to `theme.css` beside it |
| `status [name ...]` | the store, the default profile, and each profile's files, contrast verdicts and staleness |
| `set-default <name>` | writes `.design-profiles/.default-profile`; the profile must have a theme.css |
| `construction <name>` or `construction SEED.css [--out FILE]` | prints, or writes to `--out`, the seed → theme construction as JSON: per mode, every built colour and the Sankey of which stated values and defaults feed each variable, surfaces and numbered families grouped. Writes nothing beside theme.css |

`init` and `add` refuse to replace a seed.css unless `--force` is given.
`build` exits non-zero on a contrast defect (DT-008).
A miss no stated value drives is a defect in this skill's defaults, not in the user's profile, so report it.
A miss a stated value drives prints as `choice`, and colour-vision separation prints as `cvd`; both are information.

## The seed (DT-003, DT-004, DT-005)

One colour is a complete seed:

```css
:root {
  --primary: #5c4295;
}
```

- **`:root` holds light and mode-free values; `.dark` holds only what differs at night.**
  No `light-dark()` pairs.
- **`--primary` is the brand fill.**
  Stated only in `:root`, it is the light fill and curation solves the dark one.
- **Any variable theme.css writes may be stated, under the same name.**
  It is kept verbatim, and every value derived after it derives from it.
  Examples:
  - `--background`
  - `--muted-foreground`
  - `--link`
  - `--categorical-03`
  - `--palette-02-4`
  - `--mermaid-lineColor`
- **`var(--name)` states one value as another**, and the relation survives into theme.css.
- **Parameters,** with their defaults:
  - `--default-mode` (light)
  - `--font-heading` and `--font-sans` (a system stack)
  - `--font-mono`
  - `--radius` (12px, with an optional `.dark` value)
  - `--pill` (999px)
  - `--brand-hue` in place of `--primary`
  - `@import url(...)` for web fonts
- **Everything else passes through verbatim:** other custom properties and flat element rules, so layout lives in the profile.

Scrape heuristics:

- `accent|brand|primary|cta|highlight` → `--primary`
- fonts → `--font-*`
- corner radius → `--radius`

State a scraped neutral or chart colour only when the brand clearly hand-picked it.

## theme.css (DT-007, DT-016, DT-017, DT-018)

- **Every shadcn/ui variable in both modes,** so it drops into any shadcn project.
  `--accent` is shadcn's hover tint; the brand fill is `--primary`.
- **Extensions in shadcn grammar:**
  - `--link`
  - `--faint-foreground`
  - `--primary-subtle`
  - `--primary-border`
  - `--border-strong`
  - `--selected`
  - `--status-warning`
  - `--status-good`
- **A categorical palette:** `--categorical-01` to `-10`, each with shades `--palette-NN-1` to `-5`.
  `data-chart-palette="NN"` points `--chart-1` to `-5` at root NN.
- **Canvas variables per mode,** named `--<surface>-<key>`:
  - `--plotly-*`
  - `--cytoscape-*`
  - `--deckgl-*` (rgb())
  - `--drawio-*`
  - `--mermaid-*`
- **Mermaid:** every colour variable of Mermaid 12's `base` theme is set, and all of it survives a diagram's MermaidJS Frontmatter.
  `--mermaid-theme` pins `base` in both modes.
  `--mermaid-look` pins `neo` and `--mermaid-layout` pins `elk`.
  `--mermaid-groupTint-01` to `-10` are each root at the primary-subtle alpha as 8-digit hex: the fill a diagram's `classDef` gives a category.
  A hyphen in a Mermaid key marks nesting: `--mermaid-xyChart-plotColorPalette` is `themeVariables.xyChart.plotColorPalette`.

## Rules

- **A stated value is final.**
  Curation never pushes it to meet contrast; a miss it causes is a `choice`.
- **Categories take the palette in order** (DT-016).
  Any set of categories on any surface takes `--categorical-01`, `-02` and onward.
  Never ask what colour a category should be.
  Status is a separate channel.
- **Consumers never compute a colour.**
  They read theme.css and pass canvas variables to the library.
- **Never edit theme.css.**
  Change the seed and rebuild.
- **This skill is the only contrast gate.**
  Consumers run none of their own; they trust the build's verdicts.

## Finding a profile (DT-001)

A consumer resolves a name through five tiers, first hit wins; a profile is recognised by its `theme.css`:

```text
1  <project>/.design-profiles/<name>/
2  ~/.design-profiles/<name>/
3  <project>/.{codex,claude}/skills/<skill>/resources/profile/<name>/
4  ~/.{codex,claude}/skills/<skill>/resources/profile/<name>/
5  the consumer's own compiled fallback
```

With no name, `.default-profile` names one and it resolves the same way.
A name that resolves nowhere fails loudly.
`scripts/profile_resolver.ts` holds the lookup and `read_theme`, which parses theme.css into per-mode maps.
