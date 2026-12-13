# principle-concise-and-precise

A portable principle for writing prose that is both concise and precise.
It treats the two values as competing: each one stops the other from going too far.

## Use it

```text
/principle-concise-and-precise
```

- Agents load it when writing, editing, summarising or reviewing prose.
- Invoke it directly on text that feels too long, too terse or ambiguous.
- It needs no repository decision history, so it applies in any codebase.

## Two values in balance

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    V["Too verbose:<br/>the point is lost"]:::forbidden -->|be concise| B["Balanced: fewest words,<br/>full meaning"]:::success
    T["Too terse:<br/>meaning is inferred"]:::forbidden -->|be precise| B
    classDef success fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

<details>
<summary>How the two balancing feedback loops converge</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TB
    D["Draft"]:::input --> C{"Can a word go without<br/>changing the meaning?"}:::process
    C -->|yes| R["Remove it"]:::concise
    R --> D
    C -->|no| P{"Can it be read in<br/>more than one way?"}:::process
    P -->|yes| A["Add only the detail<br/>that settles it"]:::precise
    A --> D
    P -->|no| B["Balanced"]:::success
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef concise fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef precise fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
    classDef success fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
```

The concise loop removes words and the precise loop adds detail.
Each corrects the other's excess, so repeated passes settle on the balance.

</details>

## Reference

- [Operating instructions](SKILL.md)
