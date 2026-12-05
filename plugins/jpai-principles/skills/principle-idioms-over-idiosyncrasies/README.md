# principle-idioms-over-idiosyncrasies

A portable principle for keeping a codebase inside its language's idioms.
It steers an agent away from bespoke scripts, wrappers and conventions when the language, its toolchain or mature community tooling already solve the problem.

## Use it

```text
/principle-idioms-over-idiosyncrasies
```

- Agents load it when a plan or change introduces custom tooling, wraps a standard tool or enforces a rule of its own.
- Invoke it directly to review a plan or pull request against the lens.
- It needs no repository decision history, so it applies in any codebase.

## Order of preference

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    P["Problem"]:::input --> I["1. Language idioms<br/>and less code"]:::preferred
    I -->|not enough| C["2. Mature community<br/>tooling"]:::acceptable
    C -->|not enough| B["3. Bespoke tooling<br/>last resort"]:::costly
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef preferred fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef acceptable fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef costly fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

Stop at the first rung that solves the problem.

<details>
<summary>Evidence each rung needs before moving down</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TB
    P["Problem"]:::input --> Q1{"Idioms, standard library<br/>or toolchain solve it?"}:::process
    Q1 -->|yes| A1["Use them; delete<br/>code where possible"]:::preferred
    Q1 -->|no| Q0{"Convention and review<br/>already cover it?"}:::process
    Q0 -->|yes| A0["Keep the documented<br/>convention"]:::preferred
    Q0 -->|no| Q2{"Mature, maintained<br/>tool solves it?"}:::process
    Q2 -->|yes| A2["Adopt and configure it"]:::acceptable
    Q2 -->|no| R["State-of-the-art review<br/>and sanity check"]:::process
    R --> A3["Write bespoke tooling;<br/>record the review"]:::costly
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef preferred fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef acceptable fill:#92400e,stroke:#fcd34d,color:#fff,stroke-width:2px
    classDef costly fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

Recording the review lets the next reader re-check whether a later idiom or tool can replace the bespoke code.

</details>

## Why it exists

A bespoke script once wrapped a compiler to enforce a rule that convention and review already covered.
It brought its own tests and maintenance and caught nothing new.
This principle makes that cost visible before the script is written.

## Reference

- [Operating instructions](SKILL.md)
