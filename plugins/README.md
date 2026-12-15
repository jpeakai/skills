# plugins/

Installable plugins, grouped by the job they do.
Skill and hook copies are generated from the canonical trees at the repo root.
Plugin READMEs and manifests are maintained here.
See [Editing](#editing) before changing a file in this directory.

| Plugin | Skills | Hook |
|---|---|---|
| [`jpai-essentials`](jpai-essentials/README.md) | `librarian`, `adr`, `gooddocs`, `mermaidjs-diagrams`, `richdocs`, `scheduliser`, `concise-decisions`, `agnostic`, `tickety-boo`, `snr-pr`, `cli` | yes |
| [`jpai-delivery`](jpai-delivery/README.md) | `snr-pr`, `concise-decisions`, `scheduliser`, `tickety-boo` | no |
| [`jpai-ccw`](jpai-ccw/README.md) | `ccw-setup` | no |
| [`jpai-principles`](jpai-principles/README.md) | `principle-concise-and-precise`, `principle-escalators-not-stairs`, `principle-idioms-over-idiosyncrasies` | no |

The decision, review-feedback, schedule and ticketing skills are in both plugins deliberately.
Each supports documentation and delivery work.
Installing both plugins is fine: each harness namespaces skills by plugin.

The `cli` skill is included in Essentials and remains available directly from [`../skills/cli`](../skills/cli).

## How a plugin is built

`../skills/` and `../hooks/` are the source of truth.
`composition.yaml` declares which skills each plugin composes, and [`../tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py`](../tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py) copies them in.

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    CF["composition.yaml<br/>declares the grouping"]:::cfg
    SK["../skills/"]:::src
    HK["../hooks/"]:::src
    SY["sync_plugins.py"]:::proc
    PK["plugins/&lt;plugin&gt;/<br/>real files, generated"]:::plugin
    VL["validate_plugins.py<br/>--check"]:::gate

    CF --> SY
    SK -->|copy| SY
    HK -->|copy| SY
    SY --> PK
    PK -.->|drift?| VL
    VL -.->|fails the build| PK

    classDef cfg  fill:#92400e,stroke:#fde68a,color:#ffffff,stroke-width:2px
    classDef src  fill:#2563eb,stroke:#bfdbfe,color:#ffffff,stroke-width:2px
    classDef proc fill:#7c3aed,stroke:#ddd6fe,color:#ffffff,stroke-width:2px
    classDef plugin fill:#065f46,stroke:#a7f3d0,color:#ffffff,stroke-width:2px
    classDef gate fill:#be123c,stroke:#fecdd3,color:#ffffff,stroke-width:2px
```

*One direction only.*
Content flows canonical → plugin; the gate only ever reports.

<details>
<summary>📋 Complete diagram — what a plugin contains and who reads which part</summary>

```mermaid
flowchart TB
    CF["composition.yaml"]:::cfg
    SY["tools/plugin-ci/src/plugin_ci/commands/sync_plugins.py"]:::proc

    subgraph src["Canonical — hand-edited"]
        SKD["../skills/&lt;name&gt;/<br/>SKILL.md + resources"]:::src
        HKJ["../hooks/hooks.json"]:::src
        HKP["../hooks/tool_coach.py"]:::src
        HKR["../hooks/tool_coach_rules.json"]:::src
        HKT["../hooks/test_tool_coach.py<br/>not published"]:::orphan
    end

    subgraph plugin["plugins/&lt;plugin&gt;/ — generated"]
        CPJ[".claude-plugin/plugin.json"]:::manif
        XPJ[".codex-plugin/plugin.json"]:::manif
        PSK["skills/&lt;name&gt;/"]:::plugin
        PHK["hooks/"]:::plugin
    end

    CC["Claude Code<br/>auto-discovers"]:::host
    CX["Codex<br/>reads declared paths"]:::host

    CF --> SY
    SKD --> SY
    HKJ & HKP & HKR --> SY
    SY --> PSK
    SY --> PHK
    CPJ --> CC
    XPJ --> CX
    PSK & PHK --> CC
    PSK & PHK --> CX

    classDef cfg    fill:#92400e,stroke:#fde68a,color:#ffffff,stroke-width:2px
    classDef src    fill:#2563eb,stroke:#bfdbfe,color:#ffffff,stroke-width:2px
    classDef orphan fill:#475569,stroke:#cbd5e1,color:#ffffff,stroke-width:2px,stroke-dasharray:4 3
    classDef proc   fill:#7c3aed,stroke:#ddd6fe,color:#ffffff,stroke-width:2px
    classDef plugin   fill:#065f46,stroke:#a7f3d0,color:#ffffff,stroke-width:2px
    classDef manif  fill:#0f766e,stroke:#99f6e4,color:#ffffff,stroke-width:2px
    classDef host   fill:#334155,stroke:#cbd5e1,color:#ffffff,stroke-width:2px
```

Each plugin's root `plugin.json` is hand-written.
Sync writes its version and description into the Claude and Codex manifests, whose other fields are hand-written.
`skills/` and `hooks/` are generated.
The hook test suite stays canonical and is deliberately not shipped.
Only a plugin that sets `hooks: true` in `composition.yaml` gets a `hooks/` directory.

</details>

### Why copies and not symlinks

Symlinks are the obvious way to compose plugins from one canonical tree, and Claude Code handles them.
It follows links at load time and reports every skill.

Codex does not.
`codex plugin add` copies the plugin into `$CODEX_HOME/plugins/cache/<marketplace>/<plugin>/<version>` and skips symlink entries, because its path handling refuses components containing a symlink.
The failure is silent and total: the plugin installs, reports `installed, enabled`, and carries an **empty** `skills/` directory.
Nothing errors on any surface.

So the plugins hold real files.
The duplication is cheaper than it looks: git stores content addressed by hash, so every mirrored copy collapses onto the same object.
Mirroring the skill trees left `.git` *smaller* than before.
Three paths now carry `concise-decisions/SKILL.md`, and all three share one blob:

```
$ git ls-files -s '*concise-decisions/SKILL.md'
100644 08fb9432e72f5928d31a232b36169834c49d03ff 0  plugins/jpai-delivery/skills/concise-decisions/SKILL.md
100644 08fb9432e72f5928d31a232b36169834c49d03ff 0  plugins/jpai-essentials/skills/concise-decisions/SKILL.md
100644 08fb9432e72f5928d31a232b36169834c49d03ff 0  skills/concise-decisions/SKILL.md
```

The cost is working-tree disk, not history.

## Editing

**Never edit a file under `plugins/*/skills/` or `plugins/*/hooks/`.**
It is generated output, and the next sync overwrites it.

| To do this | Change this | Then run |
|---|---|---|
| Change a skill | `../skills/<name>/` | `make fix` for validation; omit generated copies from the PR |
| Change the hook | `../hooks/` | `make fix` for validation; omit generated copies from the PR |
| Add or remove a skill from a plugin | [`composition.yaml`](composition.yaml) | `make fix` for validation; omit generated copies from the PR |
| Update a plugin overview | that plugin's `README.md` | `make docs-ci` |
| Bump a plugin's version or change its description | that plugin's root `plugin.json` only | `make fix` for validation; omit the derived manifests from the PR |
| Change a plugin's name | every `plugin.json` of that plugin | `make ci` |

Each plugin carries one manifest per ecosystem:

- `.claude-plugin/plugin.json` for Claude Code.
  Skills and hooks are auto-discovered, so it declares no paths.
- `.codex-plugin/plugin.json` for Codex.
  Declares `skills` and `hooks` explicitly, plus an `interface` block for presentation.

- `plugin.json` at the plugin root for Kiro.
  The [Agent Plugins](https://agent-plugins.org/) manifest that makes the plugin a Kiro power; Kiro requires `keywords`.

The root `plugin.json` holds the authored version and description; sync copies both into the others.
`validate_plugins.py` asserts they agree on name and version, so a rename cannot land half-done.

## Release tags

Feature PRs contain canonical skill and hook changes, composition, root manifests and plugin overviews.
Generated `plugins/*/skills/` and `plugins/*/hooks/` copies, and the derived Claude and Codex manifest fields, stay out of feature PRs.
The pull-request job builds them locally and runs layout validation and publication tests with read-only repository permissions.

Every push to `main` runs [`tag-plugin-versions.yml`](../.github/workflows/tag-plugin-versions.yml).
The publisher checks out the latest `main`, regenerates plugins, validates their layout and runs publication tests.
If generated files changed, it commits and pushes only those files as `github-actions[bot]` before creating release tags.
An unchanged mirror creates no commit.

Publication runs are serialised; a concurrent update to `main` causes a normal push rejection and stops tagging.
Rerun the workflow to publish from the latest `main`.
Repository rules must permit the workflow token to push this generated commit.
The workflow uses [`GITHUB_TOKEN`](https://docs.github.com/en/actions/concepts/security/github_token), whose pushes do not trigger another workflow run.

It tags the validated commit for each plugin version that has no tag yet, named without the `jpai-` prefix: `jpai-ccw` at `0.1.0` becomes `ccw/v0.1.0`.
An existing tag is never moved, so bump the version in the plugin's root `plugin.json` to release a change.
Preview the tags with `uv run --project tools/plugin-ci plugin-ci tag --dry-run`.

## Checks

```sh
make ci           # authored files committed, plugins regenerated and validated
make harness-ci   # real install into both harnesses
```

`make ci` runs `make fix` first, then validates the regenerated plugins.
Authored files must be committed; generated plugin copies may differ from HEAD.

The last one clones HEAD into a temp directory, then installs both plugins into a throwaway `CLAUDE_CONFIG_DIR` and a throwaway `CODEX_HOME`.
`HOME` is replaced as well, because Codex reads personal skills from `~/.agents/skills`, which `CODEX_HOME` does not cover.
It then asserts each skill reaches the model-visible prompt and that no external skill root leaked into the sandbox.
