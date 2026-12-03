# mermaidjs-diagrams

Render and maintain Mermaid.JS diagrams with **visual-clarity enforcement**.

## Features

- **Render** `.md` files containing Mermaid code fences to PNG. Two
  variants by default, dark+transparent and default+white, because a diagram
  has to read on a dark host and a light host and one image cannot do both.
  Every artifact is verified as a decodable PNG: a renderer exiting 0 without
  writing an image is a failure, not a pass.
- **Render triage**: Chromium failures are classified (npm cache,
  missing browser, sandbox denial, network, diagram syntax, or unknown), the
  two mechanically remediable classes are retried once, and only one class
  ever means "edit the diagram."
- **One published lint for every gate:** every
  document uses the active design profile, or the bundled OsakaNights, and passes
  [`@jpeakai/remark-lint-slopstopper`](https://github.com/jpeakai/remark-lint-slopstopper/blob/main/RULES.md).
  The standalone CLI checks Markdown structure, prose, Mermaid parsing,
  modeled text contrast and visual complexity. Host overrides and borders
  also need explicit checks and visual inspection in both modes.
- **Ad-hoc pair checker**: `scripts/color_contrast.ts` scores any two CSS
  colours (hex, rgb, oklch, named), WCAG 2.x plus APCA Lc, and composites a
  translucent fill over a backdrop. The lint has no equivalent, so it stays.
- **Layout engines**: dagre, elk, tidy-tree and cose-bilkent (mindmap only),
  selectable per diagram via YAML frontmatter. `look: classic | handDrawn | neo`.
- **Design profile reader**: `scripts/design_profile.ts` turns a profile's
  theme.css, or a bundled theme (osakanights, v2ai), into an `mmdc` config, a
  categorical palette and native Slopstopper lint configuration.

## How it fits together

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    S["Diagram source"]:::input --> P["Reference palette"]:::rule
    P --> L["Parse, complexity and contrast gates"]:::process
    L --> D["Readable inline diagrams"]:::output
    D -->|optional export| R["Verified image variants"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

Author readable diagrams first, then export images only when the destination needs them.

<details>
<summary>Complete workflow and supporting components</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
    lineColor: '#64748b'
---
flowchart LR
    subgraph author["Authoring"]
        fence["mermaid fence<br/>in .md"]:::ingressPrimary
        mmd[".mmd file"]:::ingressPrimary
    end

    subgraph gates["Mandatory Quality Gates"]
        palette["Palette<br/>from reference"]:::computePrimary
        complexity["Slopstopper complexity<br/>visual score"]:::computePrimary
        contrast["Slopstopper contrast<br/>modeled text, both themes"]:::computePrimary
    end

    subgraph optional["Optional Tooling"]
        layout["Layout engine<br/>dagre / elk / tidy-tree / cose-bilkent"]:::dataSecondary
        profile["design_profile.ts<br/>theme.css to mmdc config"]:::dataSecondary
        render["mmdc<br/>PNG variants, verified"]:::dataPrimary
    end

    subgraph refs["Reference Docs"]
        rColor["color_theming.md"]:::infraSecondary
        rLayout["layout_algorithms.md"]:::infraSecondary
        rOrg["diagram_organization.md"]:::infraSecondary
    end

    fence --> palette
    mmd --> palette
    palette --> complexity
    palette --> contrast
    complexity -- pass --> render
    contrast -- pass --> render

    layout -. configures .-> fence
    profile -. themes .-> render

    rColor -. informs .-> palette
    rLayout -. informs .-> layout
    rOrg -. structures .-> fence

    classDef ingressPrimary    fill:#2563eb,stroke:#0f172a,color:#fff,stroke-width:2px
    classDef computePrimary    fill:#7c3aed,stroke:#0f172a,color:#fff,stroke-width:2px
    classDef dataPrimary       fill:#0f766e,stroke:#0f172a,color:#fff,stroke-width:2px
    classDef dataSecondary     fill:#99f6e4,stroke:#0f766e,color:#1e293b,stroke-width:1px
    classDef infraSecondary    fill:#cbd5e1,stroke:#334155,color:#1e293b,stroke-width:1px

    classDef sgBlue   fill:#dbeafe,stroke:#1e40af,color:#1e293b
    classDef sgViolet fill:#ede9fe,stroke:#5b21b6,color:#1e293b
    classDef sgTeal   fill:#ccfbf1,stroke:#0f766e,color:#1e293b
    classDef sgSlate  fill:#f1f5f9,stroke:#334155,color:#334155

    class author sgBlue
    class gates sgViolet
    class optional sgTeal
    class refs sgSlate
```

*Mermaid source flows left-to-right through two mandatory gates, structural
complexity and color contrast, both run by `@jpeakai/remark-lint-slopstopper`, before
rendering. Reference docs (dotted)
supply the rules each stage enforces.*

</details>

## Quick start

```bash
bunx @jpeakai/remark-lint-slopstopper path/to/doc.md                        # the gates: parse, complexity, contrast
make -C {SKILLS_ROOT}/mermaidjs-diagrams/scripts install-ts                 # once: locked bun deps
bun run {SKILLS_ROOT}/mermaidjs-diagrams/scripts/design_profile.ts palette # profile colours for the authored styles
make -C {SKILLS_ROOT}/mermaidjs-diagrams/scripts cli-demo
```

`{SKILLS_ROOT}` is the directory holding the installed skill; [`mermaidjs-diagrams.md`](mermaidjs-diagrams.md) explains how to resolve it.
Render image variants with `mmdc` only when the destination needs them; see [rendering](resources/pattern_render_markdown.md).

See [`mermaidjs-diagrams.md`](mermaidjs-diagrams.md) for usage, [`resources/`](resources/) for deep dives,
[render triage](resources/render_troubleshooting.md) when a render fails for
reasons that aren't the diagram, and [`scripts/AGENTS.md`](scripts/AGENTS.md)
for the maintenance guide.

Theme curation delegates to design-profiles when available.
With no selected profile, use the compiled `resources/themes/osakanights/theme.css`.
The skill also bundles `resources/themes/v2ai/theme.css`, selected by name.
The palette reader exposes ten categorical families and five shades per family.
See [theming](resources/color_theming.md) for compound boundaries, nested groups,
entity rows and sequence participants.
