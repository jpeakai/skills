# Glossary

The ubiquitous language for this skill repository.
Use each Title Case term for its defined meaning rather than introducing a synonym.
Add new domain terms here in the same change that introduces them.
Give each term its own alphabetical H2 and a node in one of the relationship diagrams.
A term built on another term keeps that term's full name, unless its entry gives a short form.

Governance, review and delivery terms:

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    M["Maintainer"]:::people
    R["Requirement"]:::rule
    A["Agent"]:::people
    D["Dialect"]:::record
    DR["Decision Record"]:::record
    CS["Canonical Skill"]:::info
    P["Plugin"]:::pipeline
    GF["Generated File"]:::record
    S["Signal"]:::info
    N["Noise"]:::forbidden
    FI["Finding"]:::record
    PE["Persona"]:::info
    H["Harness"]:::people
    PW["Power"]:::pipeline
    UB["UI Build"]:::pipeline
    RC["Registry Component"]:::info
    CW["Cloud Worker"]:::people
    SS["Setup Script"]:::rule
    RT["Release Tag"]:::record
    T["Tool"]:::pipeline
    SG["Size Guideline"]:::rule
    SR["Skills Root"]:::info
    SKG["Skill CI"]:::rule
    CMP["ADR Compaction"]:::rule
    NA["NotAccepted"]:::info
    PR["Principle"]:::rule
    AN["Anchor"]:::record
    RTK["Research Track"]:::pipeline
    LT["Lateral Track"]:::pipeline
    BS["Blindspot"]:::forbidden
    M -- sets --> SG
    PR -- packaged as --> CS
    T -- validates --> P
    M -- maintains --> T
    M -- states --> R
    R -- guides --> A
    A -- uses --> D
    D -- organises --> DR
    DR -->|records| R
    CS -- implements --> R
    CS -- mirrored into --> P
    P -- contains --> GF
    S -- improves safeguards in --> CS
    N -- improves review filters for --> CS
    PE -- reports --> FI
    FI -- triaged into --> S
    FI -- triaged into --> N
    H -- installs --> P
    P -- packaged as --> PW
    RC -- composes --> UB
    UB -- produces --> GF
    CW -- starts from --> SS
    P -- versioned by --> RT
    SS -- downloads from --> RT
    SR -- locates --> CS
    SKG -- checks --> CS
    CMP -- purges superseded --> DR
    NA -- flags --> DR
    A -- writes --> AN
    AN -- grounds --> RTK
    LT -- is a --> RTK
    RTK -- reveals --> BS
    classDef people fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef info fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef rule fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
    classDef pipeline fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef record fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

Design and document format terms:

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    SP["Shadcn Preset"]:::record
    DP["Design Profile"]:::record
    DPL["Design Profile Library"]:::record
    PT["Prebuilt Theme"]:::record
    CAT["Categorical Scheme"]:::info
    SEQ["Sequential Scheme"]:::info
    RN["Role Name"]:::rule
    RX["Role Extension"]:::rule
    MCF["Markdown Code Fence"]:::record
    MF["Markdown Frontmatter"]:::record
    MJF["MermaidJS Frontmatter"]:::record
    RB["RichBlock"]:::info
    SP -- resolves into --> DP
    DPL -- supplies --> DP
    DP -- provides --> CAT
    DP -- provides --> SEQ
    DP -- compiles --> PT
    SP -- defines --> RN
    DP -- adds --> RX
    MF -- heads the file of --> MCF
    MCF -- carries --> MJF
    DP -- styles --> MJF
    RB -- is a --> MCF
    classDef info fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef rule fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef record fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

## ADR Audit

The adr skill's check that a repo applies its Accepted Decision Records.
One subagent per record looks for where the record applies and whether the repo follows it.
It runs ADR Coherence first, and stops on any Tension; it reports a violation only when a fresh verifier subagent cannot clear it.

## ADR Coherence

The adr skill's cross-check of a Value System: subagents compare its Decision Records and Principles with each other to find Decisions in Tension.
It also asks each record whether it decides how something is implemented now, or plays historian and restates exposition.
It runs ADR Validate first, and raises a Gap only against an ambiguity the caller supplies.

## ADR Compaction

The Maintainer-driven clean-up of a decision log: purging its `superseded/` folder or `-superseded.md` file, and optionally renumbering or renamespacing its Decision Records.
An Agent compacts only on the Maintainer's explicit instruction.

## ADR Validate

The adr skill's structural self-check of a decision log, from each record's shape to the index's coverage.
It is a script with an exit code, so it gates CI; ADR Audit and ADR Coherence run it before any subagent reads a record.

## Agent

A coding assistant working under [AGENTS.md](AGENTS.md) and applicable scoped instructions.

## Anchor

The blindspots skill's statement of a subject's premise, intent and core value, with an inventory of its rules and the decisions behind them.
The user confirms it before any research starts, and every finding is measured against it.

## Blindspot

A gap a subject cannot see from inside itself, found by research and mapped to where in the subject it arises.

## Canonical Skill

The authoritative skill directory under `skills/`, containing runtime instructions and supporting resources.
Plugins contain generated copies of Canonical Skills.

## Canvas Variable

A theme.css custom property named `--<surface>-<key>` that carries one colour or setting for a canvas library, such as `--plotly-colorway-03` or `--mermaid-primaryColor`.
Consumers pass it to the library as is and never compute a colour.

## Categorical Scheme

A color palette used to distinguish unordered groups.
Design Profiles use a golden-angle hue walk to generate categorical chart roots.

## Cloud Worker

A Claude Code session running in a cloud container that a cloud environment configures.
Plugin, skill and AWS profile names shorten it to `ccw`.

## Decision Record

A decision and its reasoning captured in the root [ADR surface](docs/adrs/README.md) or an existing scoped decision log.
The [adr skill](skills/adr/SKILL.md) holds the rules for who may change one and how.

## Design Profile

A brand's colours, typography, chart palettes and rendering surfaces for light and dark modes.
The design-profiles skill builds it from one `seed.css` into one `theme.css`, which every consumer reads.

## Design Profile Library

A GitHub repository whose folders each hold one Design Profile's `seed.css`.
The design-profiles `add` command copies a profile from it into a project's store.
Always use the full wording, never "Profile Library".

## Dialect

The declared documentation layout and naming conventions in [docs/CONVENTIONS.md](docs/CONVENTIONS.md).

## Finding

One defect a code review reports: a file, a changed line quoted as evidence, a severity, a confidence, a failure scenario and a suggested fix.
The review-pr skill produces Findings; the snr-pr skill triages them into Signal or Noise.

## Finding Code

The TitleCase name of one finding, `{Severity}ADR{Check}{Condition}`, such as `ErrorADRTensionConflict`.
The severity is `Error` or `Warning`; it replaces a coloured emoji or a bare severity word in output, tables and diagrams.

## Generated File

A file produced from an authoritative source by a documented regeneration command.
Edit the source, then regenerate the file.

## Harness

An agent host that installs Plugins and runs their hooks: Claude Code, Codex or Kiro.
Each Harness reads its own manifest and hook wiring.

## Lateral Track

A Research Track into an adjacent field the subject never cites.
Every blindspots run has at least one.

## Maintainer

The person responsible for the repository's Requirements and accepted decisions.

## Markdown Code Fence

A Markdown block opened and closed by a run of backticks or tildes, whose info string names its language, such as `mermaid`.
A Mermaid diagram is published as MermaidJS syntax inside one.
Never shorten it to "fence".

## Markdown Frontmatter

The YAML block between `---` lines at the top of a Markdown file.
It is not the MermaidJS Frontmatter of any diagram in that file; always say which one is meant.

## MermaidJS Frontmatter

The YAML block between `---` lines at the top of a diagram's MermaidJS syntax, whose `config:` key carries that diagram's Mermaid configuration.
It is the only styling a published diagram carries, because the host calls Mermaid's `initialize()` itself.
It is not Markdown Frontmatter; always say which one is meant.

## Noise

Review feedback that lacks actionable evidence or distracts from the pull request's intent.
The resulting lesson improves the filter for future reviews.

## NotAccepted

The flag raised on a Proposed Decision Record by ADR Validate, ADR Audit and ADR Coherence.
The record may be committed, but its exact wording is not an approved decision.
Only a human moves it to Accepted, after reading it.

## Persona

A reviewer prompt with one focus, such as correctness or security, and a trigger that decides whether it runs.
A review runs only the Personas whose triggers the change matches.

## Plugin

An installable composition of Canonical Skills and optional hooks, declared in `plugins/composition.yaml`.
Say Plugin, never "pack": "pack" is an invented synonym, not a Harness term.
Claude Code and Codex say plugin; Kiro installs a Plugin as a [Power](#power).

## Prebuilt Theme

A `theme.css` built by the design-profiles CLI from a shipped example seed and copied into a consumer skill by `make profile-themes`.
A consumer uses it when a project has no profile of its own.

## Power

Kiro's installable form of a Plugin, recognised by the Agent Plugins `plugin.json` at the Plugin root.
A Power carries skills but not hooks, so Kiro hook wiring ships in `kiro-conf/`.

## Principle

A Canonical Skill named `principle-*` that states one portable lens as given, we prefer, because and unless.
It carries no project history, so it applies in any repository; that repository's own Decision Records take precedence.

## Registry Component

A bespoke React component curated in the `jpeakai/ui` shadcn registry and installed into a UI Build at a pinned commit.
It reads the host's shadcn variables, so the brand injected at runtime themes it.

## Release Tag

A git tag marking one Plugin version, named the plugin without its `jpai-` prefix, then `/v` and the version.
A workflow creates it on `main`, and it is never moved.

## Requirement

A behavior or constraint explicitly required by the Maintainer.

## Research Track

One research question derived from a confirmed Anchor, naming the Anchor part it tests and its kind: literature, state of the art or practitioner precedent.
The blindspots skill gives each track its own research subagent.

## RichBlock

A richdocs Markdown Code Fence whose info string names a renderer that not every host supports, such as `plotly`.
The richdocs HTML companion upgrades it into an interactive canvas; any other host shows it as a code block.

## RichDocs Explainer

The Markdown document `/blindspots` fills from its template, then gates and renders with `/richdocs`.
Write it in Title Case as a term of art, never as a plain "explainer".

## Role Extension

A colour role shadcn has no variable for, named in shadcn's grammar and documented as an extension.
The extensions are:

- `link`: brand-coloured text that is readable on the page.
- `faint-foreground`: text quieter than `muted-foreground`.
- `primary-subtle`: a faint brand tint behind content.
- `primary-border`: a brand-coloured border that stays visible on every ground.
- `border-strong`: a border that must stay visible.
- `selected`: the fill of a selected item.

## Role Name

A shadcn theme-variable name used for a colour role on every consumer-facing surface, such as `primary` or `muted-foreground`.
A plain name is a background; its `-foreground` partner is the text that sits on it.

## Schema Version

The whole number a Decision Record and its surface's `TEMPLATE.md` declare as `schemaVersion`, naming the record shape they follow.
Every change to the shape is the next version, and ADR Validate warns on a template or record behind it.
A `scheduliser` schedule file declares its own `schemaVersion`, and the script refuses any version it does not read.

## Sequential Scheme

A color palette used to represent ordered magnitude.
A Design Profile expands each categorical hue into a five-shade Sequential Scheme.

## Setup Script

The cloud environment's script that runs once per cached snapshot, before the agent starts.
It installs Plugins.
It cannot read the environment's saved variables, so per-session state belongs to the `ccw-setup` skill.

## Shadcn Preset

A versioned string selecting shadcn theme, font, chart, and component-style options.
The public decoder and registry APIs resolve those choices into a saved Design Profile input.

## Signal

Review feedback supported by evidence and worth acting on within the pull request's intent.
The resulting fix strengthens safeguards against that category of problem.

## Size Guideline

The contributing guide's limits on one pull request: by default under 1000 changed lines and under 20 changed files.
Planned work over either limit splits into a parent issue with sub-issues; a branch that grows past one asks whether to split or continue.
A repository's own contributing guide may set different limits.

## Skill CI

The `ci` target of a Canonical Skill's `scripts/Makefile`, run as `make -C skills/<skill>/scripts ci`.
It includes the shared fragments under `make/`, so every skill enforces the same coding standard, and Plugins omit it.
Name it Skill CI or the `ci` target, never a "gate": that word has become filler in generated prose.

## Skills Root

The absolute parent directory of an installed Canonical Skill, written `{SKILLS_ROOT}` in skill instructions.
Agents resolve it from the Harness-supplied skill location or the installed `SKILL.md` path, never from a Harness directory name.

## Term of Art

A word with one defined meaning in this repository's ubiquitous language, written in Title Case and defined in this glossary.
Qualify an ambiguous stem word with its domain, such as Markdown Frontmatter or MermaidJS Frontmatter.

## Tension

Two Accepted Decision Records or Principles in one Value System whose decisions compete over the same subject.
It resolves through a new record that supersedes one or both records whole.
It also resolves through a Maintainer refining and rewording the existing Accepted Decision Records or Principles.

## Theme Construction

The record of how one Design Profile build turns a seed.css into theme.css.
It holds each variable's built colour per mode, and the stated values and default constants it read.
design-profiles computes it from a seed.css (`profiles.ts construction`); the richdocs showcase calls that command on each brand's seed.css when it generates a page.
The richdocs showcase draws it as a Sankey, surface specimens and an OKLCH palette view.

## Tool

A self-contained command-line subproject under `tools/<category>/` that automates a focused repository responsibility.
Each Tool owns its dependencies, lockfile, tests, README and agent instructions, and follows the repository coding standards.

## UI Build

The dev-time Vite and shadcn project under `web/richdocs-ui/` that produces the richdocs page bundles.
Its output ships as Generated Files in `skills/richdocs/assets/`; the project itself never ships.

## Value System

The collective term for Accepted Decision Records and Principles.
ADR Coherence and the concise-decisions skill's due diligence flag its NotAccepted records and Tension.
