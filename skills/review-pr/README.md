# review-pr

Review a pull request, the current branch or a patch file, and report evidence-backed **Findings** with a merge verdict.
Trigger-gated reviewer **Personas** look for defects in parallel; a script validates, deduplicates and numbers what they find.
The skill reports and never fixes.
Triage of the resulting feedback belongs to [snr-pr](../snr-pr/README.md).

## Use it

```text
$review-pr review the current branch
$review-pr review PR 42 and post the findings as comments
$review-pr review change.diff and save the JSON report to review.json
```

## Review loop

```mermaid
flowchart LR
    T["Change under review"]:::input --> P["Personas find defects"]:::process
    L["Recorded review lessons"]:::rule --> P
    P --> M["Script checks evidence and merges"]:::process
    M --> R["Findings and verdict"]:::output
    R --> S["snr-pr triage"]:::rule
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

Every Finding quotes the exact changed line it is about, or the script drops it.

<details>
<summary>Complete review workflow</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    A["Resolve PR, base or patch"]:::input --> D["Save the diff"]:::input
    D --> C["Read rules and lessons"]:::rule
    C --> G{"Which triggers match?"}:::process
    G -->|always| P1["Correctness"]:::process
    G -->|written rules| P2["Project standards"]:::process
    G -->|code or tests| P3["Testing"]:::process
    G -->|risky surface| P4["Security"]:::process
    P1 --> M["merge_findings.py"]:::output
    P2 --> M
    P3 --> M
    P4 --> M
    M --> V["Chat, JSON or PR comments"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

</details>

## Boundaries

- The review never checks out, switches or edits the working tree.
- Findings without a quoted changed line, or with low confidence, are dropped and counted.
- Code is never sent to another model provider.
- PR comments are posted only on request, as one comment-only review.
- Fixing Findings and learning from them is snr-pr's work.

## Reference

- [Operating instructions](SKILL.md)
- [Finding schema and severity](resources/findings.md)
- [Persona prompts](resources/personas/)
- [Decision log](docs/adrs/README.md)
- [Seeded-bug evals](../../evals/review-pr/README.md)
