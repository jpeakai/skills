# librarian architecture

How one `/librarian` invocation expands into work.
Each lens below has an overview that stays visible and a detailed reference you can expand.
The last section lists the permutation axes.

## 1. Mode dispatch

Every mode runs Step 0 first, then branches on the first argument.

```mermaid
flowchart LR
    INV["/librarian args"]:::input
    S0["Step 0<br/>resolve dialect"]:::rule
    AUD["audit<br/>(default)"]:::step
    APP["apply"]:::step
    INI["init"]:::step
    PLAN["Shelving plan"]:::artifact
    MOV["Moves, extracts,<br/>stubs, links"]:::artifact
    CORE["Core documents"]:::artifact

    INV --> S0
    S0 --> AUD --> PLAN
    S0 --> APP --> MOV
    S0 --> INI --> CORE
    PLAN -. feeds .-> APP

    classDef input    fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule     fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step     fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

*Three modes, one shared dialect step.*
Audit is the only read-only mode.

<details>
<summary>Complete diagram: arguments, resources and outputs per mode</summary>

```mermaid
flowchart LR
    subgraph ARGS["Arguments"]
        BARE["bare"]:::input
        PATH["path scope"]:::input
        FLV["simple / standard /<br/>complex"]:::input
    end

    subgraph MODES["Modes"]
        AUD["audit"]:::step
        APP["apply"]:::step
        INI["init"]:::step
    end

    subgraph RES["Resources loaded"]
        BASE["baseline.md"]:::resource
        SMELL["misplacement_smells.md"]:::resource
        FLAV["flavours.md"]:::resource
        CTPL["conventions_template.md"]:::resource
        GTPL["glossary_template.md"]:::resource
    end

    subgraph OUT["Outputs"]
        PLAN["Shelving plan"]:::artifact
        MOV["git mv + link rewrites"]:::artifact
        CORE["CONVENTIONS, AGENTS + stub,<br/>GLOSSARY, CODING_STANDARDS"]:::artifact
    end

    BARE --> AUD
    PATH --> AUD
    PATH --> APP
    FLV --> INI
    AUD --> BASE
    AUD --> SMELL
    AUD --> FLAV
    INI --> CTPL
    INI --> GTPL
    AUD --> PLAN
    APP --> MOV
    INI --> CORE

    classDef input    fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef step     fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef resource fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

</details>

## 2. Dialect resolution

Every contested question is answered by the highest rung that has evidence, and the audit names the rung.

```mermaid
flowchart TB
    Q["Contested question"]:::input
    DEC["Declared dialect<br/>docs/CONVENTIONS.md"]:::rule
    OBS["Observed dialect<br/>3+ instances"]:::rule
    BAS["Baseline"]:::resource
    V["Verdict + rung named"]:::artifact

    Q --> DEC -- silent --> OBS -- silent --> BAS
    DEC -- rules --> V
    OBS -- rules --> V
    BAS --> V

    classDef input    fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule     fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef resource fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

*Declared beats observed, and observed beats baseline.*

<details>
<summary>Complete diagram: named conventions, majority rule and forbidden findings</summary>

```mermaid
flowchart TB
    Q["Contested question"]:::input
    DEC["CONVENTIONS.md<br/>declares it?"]:::rule
    NAMED["Named convention"]:::rule
    OBS["3+ consistent<br/>instances?"]:::rule
    MIX["Inconsistent repo"]:::rule
    MAJ["Majority is dialect,<br/>minority are findings"]:::step
    BAS["Baseline + flavour"]:::resource
    REC["Baseline prefers otherwise"]:::step
    V["Verdict + rung named"]:::artifact
    REC2["Recommendation only"]:::artifact
    NO["Finding from baseline<br/>over a local choice"]:::forbidden

    Q --> DEC
    DEC -- yes --> V
    DEC -- names one --> NAMED --> V
    DEC -- no --> OBS
    OBS -- yes --> V
    OBS -- mixed --> MIX --> MAJ --> V
    OBS -- no --> BAS --> V
    BAS --> REC --> REC2
    REC -. never .-> NO

    classDef input     fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule      fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step      fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef resource  fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef artifact  fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

</details>

## 3. Audit pipeline

Read-only.
Charters come first, so every misplacement verdict cites one.

```mermaid
flowchart LR
    INV["Inventory"]:::step
    CH["Charter table"]:::rule
    EX["Existence +<br/>cross-links"]:::step
    MIS["Misplacement<br/>M + P smells"]:::step
    GR["Graduation check"]:::step
    PLAN["Shelving plan<br/>Error, Warning,<br/>Recommendation"]:::artifact
    OFFER["Offer: apply all,<br/>Errors only, report"]:::input

    INV --> CH --> EX --> MIS --> GR --> PLAN --> OFFER

    classDef input    fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule     fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step     fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

*Seven stages, no writes.*

<details>
<summary>Complete diagram: every check feeding the plan</summary>

```mermaid
flowchart LR
    subgraph EXIST["Existence"]
        REQ["Required set:<br/>README, CONTRIBUTING,<br/>CODING_STANDARDS, AGENTS,<br/>ADRs, GLOSSARY"]:::step
        STUB["CLAUDE.md is<br/>exactly @AGENTS.md"]:::step
        ADRS["ADR surface present,<br/>contents to /adr audit"]:::step
        GLOS["GLOSSARY shape"]:::step
        LOC["Health-file locations"]:::step
    end

    subgraph LINKS["Cross-links"]
        L1["AGENTS to ADRs"]:::step
        L2["AGENTS to GLOSSARY"]:::step
        L3["AGENTS to CONVENTIONS"]:::step
        L4["CONTRIBUTING + AGENTS<br/>to CODING_STANDARDS"]:::step
        L5["README to CONTRIBUTING"]:::step
    end

    subgraph SMELLS["Misplacement"]
        M["M1-M10<br/>whole document"]:::step
        P["P1-P8<br/>within a file"]:::step
    end

    GR["Graduation<br/>triggers"]:::rule
    PLAN["Shelving plan"]:::artifact

    REQ --> PLAN
    STUB --> PLAN
    ADRS --> PLAN
    GLOS --> PLAN
    LOC --> PLAN
    L1 --> PLAN
    L2 --> PLAN
    L3 --> PLAN
    L4 --> PLAN
    L5 --> PLAN
    M --> PLAN
    P --> PLAN
    GR -- Recommendation only --> PLAN

    classDef rule     fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step     fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef resource fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

</details>

## 4. Apply operations

A closed set of seven operations, each loss-free.

```mermaid
flowchart LR
    PLAN["Shelving plan row"]:::input
    OPS["create-stub, move, rename,<br/>extract, merge, link, symlink"]:::step
    INVAR["Invariants:<br/>git mv, link rewrite,<br/>verbatim cargo"]:::rule
    VER["Verify: old paths<br/>resolve, renames only"]:::step
    DONE["Commit-sized change"]:::artifact
    DEL["Delete"]:::forbidden

    PLAN --> OPS --> INVAR --> VER --> DONE
    OPS -. never .-> DEL

    classDef input     fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule      fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step      fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef artifact  fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

*Deletion is not in the vocabulary.*

<details>
<summary>Complete diagram: each operation and its guard</summary>

```mermaid
flowchart LR
    subgraph OPS["Operations"]
        CS["create-stub"]:::step
        MV["move / rename"]:::step
        EXT["extract"]:::step
        MRG["merge"]:::step
        LNK["link"]:::step
        SYM["symlink"]:::step
    end

    subgraph GUARDS["Guards"]
        G1["Stub marker +<br/>required links"]:::rule
        G2["git mv +<br/>repo-wide rewrite"]:::rule
        G3["Verbatim section,<br/>link left at source"]:::rule
        G4["Merged file<br/>leaves a link"]:::rule
        G5["ADR ids immutable"]:::rule
    end

    VER["Grep old paths<br/>and anchors"]:::step
    OK["Renames, not<br/>delete + add"]:::artifact
    REWORD["Reword cargo<br/>in transit"]:::forbidden
    RENUM["Renumber an ADR"]:::forbidden

    CS --> G1
    MV --> G2
    MV --> G5
    EXT --> G3
    MRG --> G4
    LNK --> VER
    SYM --> VER
    G1 --> VER
    G2 --> VER
    G3 --> VER
    G4 --> VER
    G5 --> VER
    VER --> OK
    EXT -. never .-> REWORD
    MV -. never .-> RENUM

    classDef rule      fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step      fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef artifact  fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

</details>

## 5. Init

A flavour sets the starting shape; observed practice overrides it line by line.

```mermaid
flowchart LR
    ARG["init [flavour]"]:::input
    PICK["Pick flavour<br/>or infer one"]:::rule
    OBS["Observed practice<br/>overrides preset"]:::rule
    CONV["docs/CONVENTIONS.md"]:::artifact
    AG["AGENTS.md +<br/>CLAUDE.md stub"]:::artifact
    GL["GLOSSARY.md"]:::artifact
    CSD["CODING_STANDARDS.md"]:::artifact
    ADR["Pointer to<br/>/adr setup"]:::artifact

    ARG --> PICK --> OBS
    OBS --> CONV
    OBS --> AG
    OBS --> GL
    OBS --> CSD
    OBS --> ADR

    classDef input    fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule     fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

*Four core documents, each written only when missing, and a pointer for the ADR surface.*

<details>
<summary>Complete diagram: flavours, templates and wiring</summary>

```mermaid
flowchart LR
    subgraph FLV["Flavour"]
        NONE["none: infer"]:::input
        MIN["simple"]:::input
        STD["standard"]:::input
        RIG["complex"]:::input
    end

    PICK["Preset dialect"]:::rule
    OBS["Observed lines win,<br/>defaults marked"]:::rule

    subgraph TPL["Templates"]
        CT["conventions_template"]:::resource
        GT["glossary_template"]:::resource
        ST["coding_standards_template"]:::resource
    end

    subgraph WRITE["Writes"]
        CONV["CONVENTIONS.md<br/>Flavour line + layout map"]:::artifact
        AG["AGENTS.md"]:::artifact
        CL["CLAUDE.md =<br/>@AGENTS.md"]:::artifact
        GL["GLOSSARY.md<br/>6 seed terms"]:::artifact
        CSD["CODING_STANDARDS.md<br/>per language"]:::artifact
        ADRS["Pointer to<br/>/adr setup"]:::artifact
    end

    MVCL["Full CLAUDE.md<br/>git mv to AGENTS.md"]:::step

    NONE --> PICK
    MIN --> PICK
    STD --> PICK
    RIG --> PICK
    PICK --> OBS
    CT --> CONV
    GT --> GL
    ST --> CSD
    OBS --> CONV
    OBS --> CSD
    OBS --> ADRS
    MVCL --> AG
    AG --> CL
    AG -- links --> CONV
    AG -- links --> GL
    AG -- links --> CSD

    classDef input    fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef rule     fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef step     fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef resource fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef artifact fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
```

</details>

## 6. Permutations

The skill expands along mode, argument, dialect rung and repo state.
No eval suite runs these combinations ([LBADR-029](docs/adrs/LBADR-029-the-skill-carries-no-evals.md)).
