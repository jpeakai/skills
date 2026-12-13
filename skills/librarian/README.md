# librarian

Keeps a repository's documentation *organised*

- the canonical documents exist (README, CONTRIBUTING, CODING_STANDARDS, an agent file, an ADR surface, a GLOSSARY),
- carry the right names,
- live in the right locations, and
- cross-link as required: including spotting sections that semantically belong in a different file.

This skill is about _**curation**_ not _**content**_.

## Table of Contents

<details><summary>Click to expand</summary>

<!--TOC-->

- [librarian](#librarian)
  - [Table of Contents](#table-of-contents)
  - [Quickstart](#quickstart)
  - [Architecture](#architecture)
  - [Reference](#reference)
    - [Troubleshooting](#troubleshooting)
  - [For maintainers](#for-maintainers)

<!--TOC-->

</details>

## Quickstart

In Claude Code:

```text
/librarian                      # audit the whole repo, get a shelving plan
/librarian audit docs/          # audit one subtree (dialect still repo-rooted)
/librarian init                 # bootstrap docs/CONVENTIONS.md from observed practice
/librarian init standard        # scaffold a named flavour (minimal|standard|rigorous)
/librarian apply                # execute the approved shelving plan
/librarian index docs/          # curate queryable YAML siblings for a document set
```

The ADR surface's contents (record shape, setup, migration, compliance) belong to the `adr` skill.
The librarian checks only that the surface exists and is linked, and points at `/adr setup` or `/adr audit`.

Driving the indexer directly (no agent needed):

```sh
# index one document into a queryable YAML sibling
bun run {SKILLS_ROOT}/librarian/scripts/md2yaml.ts docs/guide.md --out docs/guide.yml

# the gate: reconstruct the markdown from the index and fail on any drift
bun run {SKILLS_ROOT}/librarian/scripts/md2yaml.ts docs/guide.md --check
```

`{SKILLS_ROOT}` is the directory holding the installed skill; [`SKILL.md`](SKILL.md) explains how to resolve it.

The escape hatch is querying a whole corpus with `jq`, because `--json` emits the same index:

```sh
for f in docs/*.md; do
  bun run {SKILLS_ROOT}/librarian/scripts/md2yaml.ts "$f" --json
done > corpus.ndjson

# every fenced code block and its language, with the document it came from
jq -r '.file as $f | [..|objects|select(.type=="code")]|.[]|"\($f): \(.lang // "none")"' corpus.ndjson
```


## Architecture

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    D["Repository docs"]:::input --> C["Resolve local conventions"]:::process
    C --> A["Audit placement and links"]:::process
    A --> P["Shelving plan"]:::output
    P -->|when authorized| F["Loss-free changes"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

Local conventions determine what belongs where; audit produces a plan before changes.

<details>
<summary>Complete workflow and supporting components</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TD
    D[Discover dialect] --> L{Authority ladder}
    L --> C[docs/CONVENTIONS.md]
    L --> O[Observed conventions]
    L --> B[Universal baseline]
    C --> A[Audit: inventory + charters]
    O --> A
    B --> A
    A --> S[Shelving plan by severity]
    S --> AP[Apply: git mv + link rewrites]
    D --> I[Init: write CONVENTIONS.md]
    D --> X[Index: generate YAML siblings]
    X --> V{Round trip byte-exact?}
    V -->|yes: record dialect| C

    classDef primary fill:#1d4ed8,stroke:#fff,color:#fff
    classDef secondary fill:#f1f5f9,stroke:#64748b,color:#1e293b
    classDef accent fill:#047857,stroke:#fff,color:#fff
    class D,A,AP,X primary
    class C,O,B,I secondary
    class L,S,V accent
```

</details>

Every mode starts by resolving what "compliant" means for *this* repo.
A declared `docs/CONVENTIONS.md` dialect beats observed conventions, which beat the researched baseline.
The skill then audits against document charters and executes only loss-free, history-preserving operations.
Index mode is the one mode that writes without touching a source document.
It emits generated siblings and refuses to ship any it cannot reconstruct the original from, byte for byte.

## Reference

- Operating manual (modes, authority ladder, audit steps, apply invariants): [SKILL.md](SKILL.md)
- Universal compliance baseline (required set, locations, naming, ADR-surface presence and agent-file rules): [resources/baseline.md](resources/baseline.md)
- CONTRIBUTING.md shape, including the default pull request size guideline a repo may override: [resources/contributing_template.md](resources/contributing_template.md)
- Misplacement smell catalog (M1-M10 whole-doc, P1-P8 within-file): [resources/misplacement_smells.md](resources/misplacement_smells.md)
- docs/CONVENTIONS.md template + bootstrapping guidance: [resources/conventions_template.md](resources/conventions_template.md)
- Flavour presets (minimal / standard / rigorous) + graduation triggers: [resources/flavours.md](resources/flavours.md)
- Visual guide to choosing flavours and reading graduation recommendations: [resources/flavours-diagrammed.md](resources/flavours-diagrammed.md)
- Machine-readable layouts in general, adoption triggers, output shape and gotchas: [resources/structured_siblings.md](resources/structured_siblings.md)
- Research citations and counter-evidence (dated): [resources/evidence.md](resources/evidence.md)

Requirements:

- `git`, for history-preserving moves and inbound-link greps.
- Subagent support, for partial-misplacement reading on large repos.
- Index mode only: `bun` for the markdown indexer (`make -C {SKILLS_ROOT}/librarian/scripts install`).

No mode makes network calls or uses a paid API, beyond index mode's first-run dependency install.
Audit and init are cheap.
Apply mutates source files and should run on a branch.
Index writes only generated artifacts.

### Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| Audit flags a deliberate local layout as wrong | The authority ladder was skipped: a consistently-observed convention outranks the baseline; declare it in `docs/CONVENTIONS.md` to end the argument. |
| Same finding reappears after you rejected it | The ruling wasn't recorded: rejections belong in `resources/learned/adjudications.md`; add it and audits treat it as decided. |
| Apply broke inbound links | The rewrite grep missed non-markdown referrers: re-grep the old path/anchors across agent files, configs, and code comments. |
| Moved section reads as stale/wrong in its new home | Correct behaviour: cargo moves verbatim; run a content-quality pass separately. |
| `git status` shows delete + add instead of a rename | Move wasn't done with `git mv` (or the file changed too much in the same step): move first, commit, then let other tooling edit. |
| Audit reports only whole-file findings on a big repo | Partial smells need section-level reading: re-run with subagent fan-out or scope the audit to one subtree at a time. |
| Init produced dialect lines the maintainer disagrees with | Defaulted lines are marked for veto: edit `docs/CONVENTIONS.md`; the declared dialect wins all future audits. |
| `--check` reports DIFFERS on a document | The reconstruction doesn't model a construct it uses (setext headings, for example). Report it; never edit the document to suit the tool. |
| A later audit flags the generated `.yml` files as duplication | The arrangement wasn't recorded: add it and the generated-path glob to `docs/CONVENTIONS.md`, and audits treat them as build artifacts. |
| `bun: command not found` on index mode | Index mode is the only mode needing bun: install it, or use the other three modes, which are prose-only. |
| Generated siblings drifted from their sources | Regeneration wasn't wired to a make target: a command someone has to remember is a stale index. |
| Init leaves no ADR surface | Working as designed: init records the layout and points at `/adr setup`, which writes the surface with its template. |

## For maintainers

Design rationale and extension checklist: [AGENTS.md](AGENTS.md).
Decision records: [docs/adrs/](docs/adrs/README.md).
Every mode and argument permutation, diagrammed: [ARCHITECTURE.md](ARCHITECTURE.md).
