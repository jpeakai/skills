# Plugin CI

Plugin CI is the command-line Tool that turns this repository's canonical skills and hooks into installable plugins.
Contributors use it to bump a plugin's version and to check a plugin preview built under `tmp/`, so their working tree never holds generated files.
The workflow on `main` uses it to write the generated mirrors, commit them and create immutable version tags.
This Tool owns its Python environment and lockfile independently of the repository's root environment.

## What it does

Contributor commands read the authored sources and write only to `tmp/`.
Only the workflow on `main` writes generated mirrors into `plugins/` and pushes tags.

```mermaid
---
config:
  themeVariables:
    dropShadow: 'none'
    nodeShadow: false
    useGradient: false
  look: 'neo'
  layout: 'elk'
  fontFamily: '"Fira Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  htmlLabels: false
---
flowchart LR
    S["Authored<br/>sources"]:::authored
    L["validate<br/>version"]:::checks
    P["Plugin preview<br/>in tmp/"]:::generated
    M["Workflow on main<br/>sync, commit, tag"]:::publish
    G["Generated mirrors<br/>in plugins/"]:::generated
    T["Version tags"]:::publish
    S --> L
    L --> P
    S --> M
    M --> G
    M --> T
    classDef authored fill:#c3affd29,stroke:#c3affd,stroke-width:2px
    classDef generated fill:#e9b26a29,stroke:#e9b26a,stroke-width:2px
    classDef checks fill:#58d1e529,stroke:#58d1e5,stroke-width:2px
    classDef publish fill:#adca7b29,stroke:#adca7b,stroke-width:2px
```

Colours mean the same in both diagrams:

- purple: authored sources
- cyan: contributor commands and the checks they run
- orange: generated copies
- green: the workflow on `main` and what it publishes

<details>
<summary>Every command and what it reads or writes</summary>

```mermaid
---
config:
  themeVariables:
    dropShadow: 'none'
    nodeShadow: false
    useGradient: false
  look: 'neo'
  layout: 'elk'
  fontFamily: '"Fira Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  htmlLabels: false
---
flowchart LR
    SK["skills/<br/>hooks/"]:::authored
    CO["Plugin<br/>composition"]:::authored
    PJ["plugin.json<br/>manifests"]:::authored
    VE["version<br/>bumps one manifest"]:::checks
    VA["validate<br/>copies and syncs"]:::checks
    CW["check-worktree<br/>rejects edits"]:::checks
    PV["tmp/<br/>plugin-preview"]:::generated
    CK["Contract<br/>checks"]:::checks
    SY["sync<br/>on main"]:::publish
    MI["Mirrors and<br/>derived manifests"]:::generated
    CM["commit --push"]:::publish
    TG["tag --push"]:::publish
    TA["Version tags"]:::publish
    VE --> PJ
    VE --> VA
    SK --> VA
    CO --> VA
    VA --> PV
    PV --> CK
    CW -.-> MI
    SK --> SY
    CO --> SY
    PJ --> SY
    SY --> MI
    MI --> CM
    CM --> TG
    PJ --> TG
    TG --> TA
    classDef authored fill:#c3affd29,stroke:#c3affd,stroke-width:2px
    classDef generated fill:#e9b26a29,stroke:#e9b26a,stroke-width:2px
    classDef checks fill:#58d1e529,stroke:#58d1e5,stroke-width:2px
    classDef publish fill:#adca7b29,stroke:#adca7b,stroke-width:2px
```

</details>

## Commands

```sh
uv run --locked --project tools/plugin-ci plugin-ci --help
uv run --locked --project tools/plugin-ci plugin-ci sync
uv run --locked --project tools/plugin-ci plugin-ci sync --check
uv run --locked --project tools/plugin-ci plugin-ci validate
uv run --locked --project tools/plugin-ci plugin-ci validate --in-place
uv run --locked --project tools/plugin-ci plugin-ci check-worktree
uv run --locked --project tools/plugin-ci plugin-ci tag --dry-run
uv run --locked --project tools/plugin-ci plugin-ci version minor jpai-essentials
```

Set `--project-dir /path/to/repository` before or after a subcommand, or set `PLUGIN_CI_PROJECT_DIR`.
Otherwise the Tool searches the current directory and its ancestors for `plugins/`.
An explicit invalid root fails rather than silently selecting another repository.
Human diagnostics go to standard error and failures return a nonzero exit status.

`sync` rebuilds generated skills and hooks from canonical sources and `plugins/composition.yaml`.
The workflow on main and fresh installs run it; contributors use `validate` instead.
Its `--check` flag reports drift without writing.
Canonical development caches and evaluation suites are excluded from plugin mirrors.
Missing canonical inputs fail even when other mirrors were successfully regenerated.

`validate` copies the canonical sources, `plugins/` and both marketplaces into `tmp/plugin-preview`, runs `sync` on that copy, and checks the copy.
It never writes the working tree, and it rebuilds the preview from scratch on every run.
The publication contract tests read the same preview.

`validate --in-place` checks the working tree itself, with no preview.
The workflow on `main` uses it after `sync`, so it validates the exact files it commits and tags.

It checks:

- mirror freshness
- composition
- manifests
- hook wiring
- skill frontmatter
- marketplaces

The Tool's tests also enforce marketplace publication constraints.

`sync` also writes each plugin's version and description from `plugins/<plugin>/plugin.json` into its Claude and Codex manifests.

`check-worktree` rejects any uncommitted change, including generated mirror and derived manifest changes, which only the workflow on main writes.
`commit --push` requires `main`, an empty staging index and only generated changes; it commits those changes and pushes normally without force.
`tag --push` creates and pushes missing annotated version tags from the authored `plugins/<plugin>/plugin.json` manifests.
Existing tags remain unchanged.
These publication commands mutate Git state and are invoked by the main-branch workflow after validation.

`version <major|minor|patch> <plugin>` fetches `origin/main`, increments the plugin's `plugins/<plugin>/plugin.json` version found there and writes it to that manifest.
Repeat runs on one branch give the same version, because the base is always `origin/main`.
It then runs `validate`, which syncs only the preview, and returns its status on failure, committing and pushing nothing.
`--commit` commits only `plugins/<plugin>/plugin.json`; `--push` also commits, then pushes the current branch, and refuses `main`.
Unknown plugin names fail and list the plugins in `plugins/composition.yaml`.

Run the complete local gate:

```sh
make -C tools/plugin-ci ci
```

The gate enforces Ruff formatting and lint, strict mypy, cognitive complexity at most 15 and at least 90 percent coverage.
Tests use real temporary repositories and bare remotes.
