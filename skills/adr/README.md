# adr

Sets up, migrates, renders, self-checks and audits a repo's architecture decision records.
It turns "do our ADRs hold together?" into one command that exits non-zero, so the same check runs for an agent and in CI.
It judges the structure of the records, never the quality of their reasoning.

## Table of Contents

<details><summary>Click to expand</summary>

<!--TOC-->

- [adr](#adr)
  - [Table of Contents](#table-of-contents)
  - [Quickstart](#quickstart)
  - [Architecture](#architecture)
  - [Decision lifecycle](#decision-lifecycle)
    - [Record states](#record-states)
    - [Who may change a record](#who-may-change-a-record)
    - [Proposing a decision](#proposing-a-decision)
    - [Superseding and compacting](#superseding-and-compacting)
    - [Curating the decision set](#curating-the-decision-set)
  - [Reference](#reference)
    - [Troubleshooting](#troubleshooting)
  - [For maintainers](#for-maintainers)

<!--TOC-->

</details>

## Quickstart

In Claude Code:

```text
/adr                          # audit the Value System: selfcheck, then NotAccepted and Tension
/adr selfcheck                # the structural checks only, as CI runs them
/adr setup files              # create adrs/ with a template, an index and the AGENTS.md link
/adr setup log                # or a single-file ADRs.md log
/adr migrate okf-yaml         # move an existing surface to YAML records with generated markdown
/adr render adrs/             # regenerate an okf-yaml bundle from its .yml records
```

Driving selfcheck directly, for example as a CI step (exit 1 on any error):

```sh
uv run --no-project --with PyYAML --with Jinja2 --with jsonschema \
  {SKILLS_ROOT}/adr/scripts/adr_selfcheck.py .
```

`{SKILLS_ROOT}` is the directory holding the installed skill; [`SKILL.md`](SKILL.md) explains how to resolve it.

The escape hatch is the JSON form, for picking findings out with `jq`:

```sh
uv run --no-project --with PyYAML --with Jinja2 --with jsonschema \
  {SKILLS_ROOT}/adr/scripts/adr_selfcheck.py . --json \
  | jq -r '.findings[] | select(.severity == "error") | "\(.check)\t\(.where)"'
```

## Architecture

The generated graph viewer displays records beside the graph on desktop.
On narrow screens, selecting a record opens a full-screen reader with the title immediately visible.
Use **Back to graph** to return with the selected node still highlighted.

```mermaid
flowchart LR
    F["Find the surface"] --> A["Selfcheck: 10 checks"]
    S["Setup"] --> A
    M["Migrate"] --> A
    R["Render okf-yaml"] --> A
    A --> T["Findings table<br/>exit 1 on error"]
    A --> V["Audit: NotAccepted,<br/>Tension, Gap"]

    classDef primary fill:#1d4ed8,stroke:#fff,color:#fff
    classDef accent fill:#047857,stroke:#fff,color:#fff
    class F,S,M,R primary
    class A,T,V accent
```

Every mode starts by finding the surface: a Dialect line in `docs/CONVENTIONS.md`, else the shallowest `adrs/`, `adr/`, `decisions/`, `ADRs.md` or `DECISIONS.md`.
Every mutating mode ends by running selfcheck, so none is done until selfcheck passes.
Audit runs selfcheck first, then reads the Value System with subagents.

<details><summary>What selfcheck checks</summary>

```mermaid
flowchart TD
    REC["Records"] --> SCH["schema<br/>parts or JSON Schema"]
    REC --> IDS["ids<br/>no gaps or duplicates"]
    REC --> IMM["immutable<br/>git history"]
    REC --> REL["relations<br/>targets resolve"]
    REC --> SUP["superseded<br/>whole, both ways, in superseded/"]
    REC --> ACC["accepted<br/>warning NotAccepted"]
    REC --> NAM["name<br/>warning 3 to 6 word slug"]
    BUN["okf-yaml bundle"] --> FRE["fresh<br/>matches a build"]
    AG["AGENTS.md"] --> WIR["wiring<br/>link + ask line"]
    IDX["Index"] --> COV["index<br/>covers every log"]

    classDef source fill:#f1f5f9,stroke:#64748b,color:#1e293b
    classDef check fill:#047857,stroke:#fff,color:#fff
    class REC,BUN,AG,IDX source
    class SCH,IDS,IMM,REL,SUP,ACC,NAM,FRE,WIR,COV check
```

The full table, with what makes each check error or warning, is in [SKILL.md](SKILL.md#selfcheck-mode).

</details>

## Decision lifecycle

The skill rests on seven principles:

- **Structure, never reasoning:** Selfcheck checks that records parse, link and stay put; it never grades an argument.
- **A new record is Proposed:** It may be committed, but it is NotAccepted until a human reads and accepts it.
- **Accepted binds Agents:** An Agent changes a decision only by proposing a record that supersedes it, with links both ways.
- **Supersession is whole:** A successor restates what survives, and the old record moves to `superseded/`.
- **The folder is what is true:** `<surface>/*` holds only current records; `superseded/` is a garbage-collection space.
- **The Maintainer curates and compacts:** The Maintainer may amend, merge, remove, purge or renumber; selfcheck asks them to confirm.
- **Compute what can be computed:** One script grades every structural check, so an Agent and CI get the same verdict.

### Record states

```mermaid
stateDiagram-v2
    [*] --> Proposed: anyone drafts
    Proposed --> Accepted: a human reads and accepts
    Proposed --> [*]: Maintainer withdraws
    Accepted --> Accepted: Maintainer amends
    Accepted --> Superseded: an accepted successor restates it whole
    Accepted --> [*]: Maintainer removes
    Superseded --> [*]: Maintainer compacts
```

A Proposed record is NotAccepted and supersedes nothing.
A Superseded record lives in `superseded/` until the Maintainer compacts the log.

### Who may change a record

```mermaid
flowchart TD
    C["A decision needs to change"]
    N{"Is it already<br/>an accepted record?"}
    P["Agent writes a new<br/>Proposed record"]
    H["Human reads<br/>and accepts"]
    I{"Did the Maintainer<br/>instruct the change?"}
    A["Agent applies<br/>the curation"]
    Y["Selfcheck reports a warning<br/>Maintainer confirms"]
    S["Agent proposes a<br/>superseding record"]
    C --> N
    N -->|no| P
    N -->|yes| I
    I -->|yes| A
    I -->|no| S
    A --> Y
    S --> H
    P --> H

    classDef agent fill:#c3affd,stroke:#645282,color:#1c1a20
    classDef human fill:#e9b26a,stroke:#755726,color:#1c1a20
    classDef gate fill:#d6bc68,stroke:#695e26,color:#1c1a20
    class P,A,S agent
    class H human
    class Y gate
```

### Proposing a decision

```mermaid
sequenceDiagram
    actor M as Maintainer
    participant G as Agent
    participant L as Decision log
    participant U as adr_selfcheck.py
    M->>G: Asks for a change
    G->>L: Writes the record as Proposed
    G->>U: Runs selfcheck
    U-->>G: warning NotAccepted: the wording is not approved
    G->>M: Repeats the coaching line verbatim
    M->>L: Reads the record and sets Accepted
    M->>U: Runs selfcheck
    U-->>M: Exit 0
```

Asking for the change does not approve the record's wording, so the record stays NotAccepted until a human accepts it.
The commit is fine; the warning tells every reader not to treat the wording as decided.

### Superseding and compacting

```mermaid
flowchart LR
    OLD["ADR-0007 current<br/>in surface"]
    NEW["ADR-0042 Proposed<br/>restates what survives"]
    ACC["Human accepts<br/>ADR-0042"]
    MOV["ADR-0007 moves to<br/>superseded/"]
    CMP["Maintainer compacts:<br/>purge, renumber"]
    OLD --> NEW
    NEW --> ACC
    ACC --> MOV
    MOV --> CMP

    classDef agent fill:#c3affd,stroke:#645282,color:#1c1a20
    classDef human fill:#e9b26a,stroke:#755726,color:#1c1a20
    classDef doc fill:#63d5bd,stroke:#1a6b61,color:#1c1a20
    class NEW agent
    class ACC,CMP human
    class OLD,MOV doc
```

The successor never retires a clause: it carries every surviving part, so the old record can leave the folder whole.

### Curating the decision set

<details><summary>Maintainer curation and an Agent's unasked edit, side by side</summary>

```mermaid
sequenceDiagram
    actor M as Maintainer
    participant G as Agent
    participant L as Decision log
    participant U as adr_selfcheck.py
    alt Maintainer instructs the curation
        M->>G: Amend, merge or remove these records
        G->>L: Applies the change
        G->>U: Runs selfcheck
        U-->>G: warning immutable or ids: confirm the curation
        G->>M: Asks for confirmation
        M-->>G: Confirms
        U-->>M: Exit 0, nothing to revert
    else Agent edited an accepted record unasked
        G->>L: Rewrites an accepted argument
        G->>U: Runs selfcheck
        U-->>G: warning immutable: confirm the curation
        G->>M: Asks for confirmation
        M-->>G: Not my change
        G->>L: Reverts the edit
        G->>L: Writes a Proposed record that supersedes it
    end
```

</details>

## Reference

- Operating manual (modes, discovery, the check table, setup and migrate steps): [SKILL.md](SKILL.md)
- Preferred shape of one record, for each layout: [resources/adr_template.md](resources/adr_template.md)
- What a decision record captures: [resources/adr_decision_theory.md](resources/adr_decision_theory.md)
- How the Value System stays compliant: [resources/adr_compliance_theory.md](resources/adr_compliance_theory.md)
- The named `okf-yaml` convention (schema, relation vocabulary, finding table, migration): [resources/adr_okf_yaml.md](resources/adr_okf_yaml.md)
  - The contract: [`resources/okf_yaml/record.schema.json`](resources/okf_yaml/record.schema.json)
  - A worked bundle, doubling as the golden fixture: [`resources/okf_yaml/example/`](resources/okf_yaml/example)

Requirements:

- `uv`, which resolves PyYAML, Jinja2 and jsonschema from pypi.org on the first run.
- `git`, for the immutability check. Without history that check is a warning, not a pass.

No mode calls a paid API.
Selfcheck and audit are read-only; setup, migrate and render write files and should run on a branch.

### Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| `immutable` flags a record you only marked superseded | The edit touched more than the Status or Relates to row. Move the rest of the change into the new record. |
| `immutable` flags every record after a reformat | A migration to the template moves text under new headings. Accept the finding as part of that migration, in the same change. |
| `immutable` or `ids` reports a warning for a record the Maintainer amended, merged or removed | Maintainer curation, so it never fails the exit code. Ask the Maintainer to confirm it; an Agent never reverts it unasked, and never makes such a change on its own initiative. |
| `fresh` flags `graph.html` after copying a bundle | The viewer embeds its directory name. Render the bundle again. |
| `schema` rejects keys like `lens` or `problem` | The schema dropped them. Delete the keys; the lens fields stay. |
| Selfcheck finds surfaces inside other repos or test data | It should not: directories with their own `.git` and every `fixtures/` are skipped. Pass `--surface` to name the surfaces explicitly. |
| `index` flags a scoped log you meant to keep separate | The root index must reach every log. Link it from the root index, even as "scoped to packages/x". |
| `superseded` flags a record as partially superseded | Supersession is whole. Restate the surviving parts in the successor, supersede the whole record, and move it to `superseded/`. |
| `superseded` flags where a record sits | A superseded record belongs in `<surface>/superseded/`, and only superseded records belong there. Move it, or fix its Status. |
| `accepted` reports a warning NotAccepted for a committed record | Committing a Proposed record is fine. The warning says its wording is not approved until a human sets Accepted. |
| `name` reports a warning for a record file | Its slug is not 3 to 6 kebab-case words. Name new records `NNN-{slug}`; rename an accepted one only with the Maintainer's approval. |
| `immutable` and `ids` report warnings after an ADR Compaction | Purging `superseded/` removes accepted records, by design. The Maintainer confirms the purge. |
| Exit 2 with "holds no decision records" | A `--surface` path has no `NNNN-*.md`, `NNNN-*.yml` or `ADRs.md` records. Check the path. |

## For maintainers

Development contract, principles and extension checklist: [AGENTS.md](AGENTS.md).
Decision log, one record per file: [docs/adrs/](docs/adrs/README.md).
