# principle-escalators-not-stairs

A portable principle for requirement integrity.
It keeps an agent from quietly turning a stated requirement into an optional, fallback or skip-with-warning path.
Other skills refer to it by its short name, `escalators-not-stairs`.

## Use it

```text
/principle-escalators-not-stairs
```

- Agents load it while planning, implementing or reviewing work against explicit requirements.
- Invoke it directly to audit a plan or diff for requirement erosion.
- It needs no repository decision history, so it applies in any codebase.

## The two outcomes

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    R["Stated requirement"]:::input --> M["Implemented<br/>and verified"]:::success
    R --> F["Fails loudly<br/>with a clear error"]:::success
    R -.->|never silently| S["Optional, fallback<br/>or skipped"]:::forbidden
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef success fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

A crash that names the missing requirement is an honest signal; a silent downgrade is not.

<details>
<summary>Where requirement erosion is caught</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TB
    R["Stated requirement"]:::input --> P["Plan the path<br/>that meets it"]:::process
    P --> Q{"Looks genuinely<br/>optional?"}:::process
    Q -->|yes| A["Ask the user"]:::rule
    A -->|confirmed optional| D["Degradation path<br/>by request"]:::success
    A -->|mandatory| I
    Q -->|no| I["Implement; import<br/>dependencies directly"]:::process
    I --> C{"Requirement met?"}:::process
    C -->|yes| V["Report success<br/>against the requirement"]:::success
    C -->|no| E["Raise and report<br/>the unmet requirement"]:::success
    I -.->|erosion| X["Skip, fallback or<br/>swallowed error"]:::forbidden
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef success fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

Only the user can make a requirement optional.

</details>

## Why the name

An escalator that breaks becomes a staircase, and people still reach the top.
Nobody reports a failure, yet the escalator was the requirement.
Not a failure is not success.

## Reference

- [Operating instructions](SKILL.md)
