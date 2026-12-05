# principle-escalators-not-stairs

The `escalators-not-stairs` skill, carried verbatim from its original.
Its runtime text is unchanged except two frontmatter lines: `name` must match this directory, and the original's `user-invokable` key is spelled `user-invocable`, the key harnesses recognise.

## Use it

```text
/principle-escalators-not-stairs
```

- Invoke it during planning, as the original says.
- Use it to review a plan or implementation for requirement erosion.
- It needs no repository decision history, so it applies in any codebase.

## The escalator is the requirement

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    R["Stated requirement"]:::input --> E["Escalator: the requirement<br/>implemented correctly"]:::success
    R --> S["Expensive stairs:<br/>graceful degradation"]:::forbidden
    S --> N["Not a failure,<br/>not success"]:::forbidden
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef success fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

Only the escalator is success.
Stairs that still reach the top are the Type 2 failure the skill exists to prevent.

<details>
<summary>The wrong feedback signal and the right one</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TB
    R["Stated requirement"]:::input --> P["Plan and implement"]:::process
    P --> W{"Did the user fail<br/>to reach the top?"}:::forbidden
    W -->|no| D["Declared done:<br/>silent Type 2 failure"]:::forbidden
    P --> C{"Is the requirement<br/>implemented correctly?"}:::process
    C -->|yes| V["Success"]:::success
    C -->|no| B["Keep building<br/>the escalator"]:::process
    B --> P
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef success fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef forbidden fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

The red question is the signal the original rejects: "Not a Failure" != "Success".

</details>

## In the original's words

> "The failure mode of an escalator is a set of stairs".
>
> However, LLMs are often "building very expensive stairs".

- Graceful degradation is not applied to interpreting user requirements, or to implementing them.
- Be a helpful and correct assistant, not a helpful but incorrect one.

## Reference

- [Operating instructions](SKILL.md), the original text.
