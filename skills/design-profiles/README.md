# Design profiles

Generate one shared theme from a brand's colour.
A profile is two files: an authored `seed.css` and a built `theme.css`.
The theme is a shadcn/ui superset in light and dark modes.
It adds a ten-root categorical palette with five shades per root.
It also paints every canvas library a document draws with.

One colour is enough; a seed may state any value the theme writes, and the defaults derive the rest.
The scripts are TypeScript, run by Node 22.18+ or Bun with no install step.

## Overview

A seed in, a theme out, with curation's model held in memory between them.

```mermaid
flowchart LR
    S["seed.css"]:::input --> C["Curate in memory"]:::process
    P["shadcn preset code"]:::input --> I["init --preset"]:::process
    I --> S
    L["Design Profile Library"]:::input --> A["add"]:::process
    A --> S
    C --> T["theme.css"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
```

<details>
<summary>Curation stages and what theme.css carries</summary>

Each stage reads only what earlier stages set; a stated value replaces a stage's rule and feeds every later stage.

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TD
    S["seed.css"]:::input --> N["Neutrals and borders"]:::process
    N --> B["Brand fill, link and ring"]:::process
    B --> ST["Status colours"]:::process
    ST --> W["Golden Walk and shades"]:::process
    W --> SF["Canvas surfaces"]:::process
    SF --> T["theme.css"]:::output
    T --> SH["shadcn variables"]:::artifact
    T --> CA["Categorical palette"]:::artifact
    T --> CV["Plotly, Cytoscape, deck.gl, Mermaid, draw.io"]:::artifact
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef artifact fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
```

</details>

## Generate a profile

From the repository root:

```bash
node skills/design-profiles/scripts/profiles.ts init demo --primary '#2266aa'
node skills/design-profiles/scripts/profiles.ts build demo
```

The commands write `.design-profiles/demo/seed.css` and `.design-profiles/demo/theme.css`.
Edit the seed to state any value under its theme.css name, then build again.
A seed can also start from:

- `--brand-hue`, a bare hue
- `--example`, a shipped brand
- `--preset`, a shadcn/ui preset code

A preset import needs the shadcn package and registry access once:

```bash
bun install --cwd skills/design-profiles/scripts --frozen-lockfile
node skills/design-profiles/scripts/profiles.ts init demo --preset b5cR4pgAc --force
```

The [runtime instructions](SKILL.md) cover every command and the seed format.
The [preset reference](resources/shadcn-presets.md) explains how a preset becomes a seed.

## Add a profile from a Design Profile Library

A Design Profile Library is a GitHub repository whose folders each hold a `seed.css`.
Name a profile by its repository and folder, as shadcn/ui names a component:

```bash
node skills/design-profiles/scripts/profiles.ts add acme/design-profiles/client/northwind
```

This copies the seed to `.design-profiles/northwind/` and builds its theme.
Append `#` and a tag, branch or full commit SHA to pin a version.
The seed's first line records the commit it came from.

Git fetches the repository, so a private library needs only your usual git access.
With the GitHub CLI, `gh auth setup-git` provides it.

To start a library, commit a folder of profiles to a repository.
`build --store <folder>` builds every profile in it.

## Maintain the skill

Read [AGENTS.md](AGENTS.md) and the [decision records](docs/adrs/README.md) before changing a rule.
Run the producer gate:

```bash
make -C skills/design-profiles/scripts ci
```

It formats, lints, type checks, runs the CLI under Node and runs the Bun tests with coverage.
The adapter's live test resolves the real registry and needs network access; every other test is offline.
