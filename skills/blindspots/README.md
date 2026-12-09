# blindspots

Finds what a skill, plan, design or document is not looking at.
It first agrees with you what the subject is, then researches what it misses, and verifies every citation before using it.

## Quickstart

In an agent session, name the subject:

```text
/blindspots skills/example-skill
```

The agent restates the subject's premise, intent and core value, then waits.
Confirm or correct that Anchor; research starts only after you confirm.

## How it works

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    A["Anchor<br/>the subject"]:::stateActive
    U{"You confirm<br/>the Anchor?"}:::stateUser
    R1["Research Track"]:::stateActive
    R2["Research Track"]:::stateActive
    L["Lateral Track"]:::stateStart
    V["Verify every<br/>citation"]:::stateWaiting
    E["RichDocs<br/>Explainer"]:::stateEnd

    A --> U
    U -- correct it --> A
    U -- confirmed --> R1 & R2 & L
    R1 & R2 & L --> V --> E

    classDef stateStart   fill:#d1fae5,stroke:#047857,color:#1e293b,stroke-width:2px
    classDef stateActive  fill:#dbeafe,stroke:#1d4ed8,color:#1e293b,stroke-width:2px
    classDef stateWaiting fill:#fef3c7,stroke:#b45309,color:#1e293b,stroke-width:2px
    classDef stateUser    fill:#ede9fe,stroke:#7c3aed,color:#1e293b,stroke-width:2px
    classDef stateEnd     fill:#cbd5e1,stroke:#334155,color:#1e293b,stroke-width:2px
```

Each Research Track runs in its own parallel subagent, and at least one is a Lateral Track into a field the subject never cites.
The RichDocs Explainer keeps what the evidence supports, maps each Blindspot to where it arises, and ranks candidate changes with a closed-question rubric.

<details>
<summary>Complete flow: Anchor, parallel subagents, verification and the RichDocs Explainer</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    A["Read the subject and its<br/>decisions, write the Anchor"]:::stateActive
    U{"User confirms<br/>the Anchor?"}:::stateUser
    T["Derive 3 to 6<br/>Research Tracks"]:::stateActive
    S1["Subagent:<br/>literature"]:::stateActive
    S2["Subagent:<br/>state of the art"]:::stateActive
    S3["Subagent:<br/>practitioner precedent"]:::stateActive
    L["Subagent:<br/>Lateral Track"]:::stateStart
    V["verify_citations.py and<br/>web fetch; drop and count"]:::stateWaiting
    X["Fill the RichDocs Explainer,<br/>rank by rubric"]:::stateActive
    G["/richdocs gate,<br/>lint and render"]:::stateEnd

    A --> U
    U -- correction --> A
    U -- confirmed --> T
    T --> S1 & S2 & S3 & L
    S1 & S2 & S3 & L --> V
    V --> X --> G

    classDef stateStart    fill:#d1fae5,stroke:#047857,color:#1e293b,stroke-width:2px
    classDef stateActive   fill:#dbeafe,stroke:#1d4ed8,color:#1e293b,stroke-width:2px
    classDef stateWaiting  fill:#fef3c7,stroke:#b45309,color:#1e293b,stroke-width:2px
    classDef stateUser     fill:#ede9fe,stroke:#7c3aed,color:#1e293b,stroke-width:2px
    classDef stateEnd      fill:#cbd5e1,stroke:#334155,color:#1e293b,stroke-width:2px
```

The track kinds are examples; each track is one kind, and a run has three to six of them.
Every subagent's report is model output to check, so only citations that pass verification reach the RichDocs Explainer.

</details>

## What you get

- What the evidence already supports, so you keep it.
- Blindspots mapped to where in the subject they arise.
- Current rules the evidence contradicts, each with a candidate change.
- Adversarial questions and the questions behind your questions.
- Candidate changes ranked by Yes answers to closed questions on effect and complexity.
- A verified bibliography with cited, verified and dropped counts.

It needs `uv` for the citation check and `/richdocs` for rendering.

## For maintainers

Maintenance rules are in [AGENTS.md](AGENTS.md) and decisions in [docs/adrs/](docs/adrs/README.md).
Contribution workflow is in [CONTRIBUTING.md](../../CONTRIBUTING.md).
