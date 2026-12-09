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
    A["1. Anchor the subject"]:::stateActive
    U{"You confirm<br/>the Anchor?"}:::stateUser
    R["2. Research Tracks<br/>in parallel"]:::stateActive
    V["3. Verify every<br/>citation"]:::stateWaiting
    E["4. richdocs<br/>explainer"]:::stateEnd

    A --> U
    U -- correct it --> A
    U -- confirmed --> R --> V --> E

    classDef stateActive  fill:#dbeafe,stroke:#1d4ed8,color:#1e293b,stroke-width:2px
    classDef stateWaiting fill:#fef3c7,stroke:#b45309,color:#1e293b,stroke-width:2px
    classDef stateUser    fill:#ede9fe,stroke:#7c3aed,color:#1e293b,stroke-width:2px
    classDef stateEnd     fill:#cbd5e1,stroke:#334155,color:#1e293b,stroke-width:2px
```

The explainer keeps what the evidence supports, maps each Blindspot to where it arises, and ranks candidate changes by effect per unit of complexity.

<details>
<summary>Complete flow: Anchor, tracks, verification and the explainer</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart TB
    A1["Read the subject and<br/>its decision records"]:::stateStart
    A2["Write premise, intent,<br/>core value, rule inventory"]:::stateActive
    U{"User confirms<br/>the Anchor?"}:::stateUser
    T["Derive 3 to 6 Research Tracks,<br/>at least one Lateral Track"]:::stateActive
    S["One subagent per track:<br/>literature, state of the art,<br/>practitioner precedent"]:::stateActive
    C["Collect citations as<br/>model output to check"]:::stateWaiting
    V["verify_citations.py:<br/>arXiv API and Crossref"]:::stateWaiting
    W["Fetch web sources<br/>and confirm the passage"]:::stateWaiting
    D["Drop and count<br/>unverifiable citations"]:::stateShortcut
    X["Fill the explainer template,<br/>rank candidate changes"]:::stateActive
    G["richdocs structure gate,<br/>source lint and render"]:::stateEnd

    A1 --> A2 --> U
    U -- correction --> A2
    U -- confirmed --> T --> S --> C
    C --> V
    C --> W
    V --> D
    W --> D
    D --> X --> G

    classDef stateStart    fill:#d1fae5,stroke:#047857,color:#1e293b,stroke-width:2px
    classDef stateActive   fill:#dbeafe,stroke:#1d4ed8,color:#1e293b,stroke-width:2px
    classDef stateWaiting  fill:#fef3c7,stroke:#b45309,color:#1e293b,stroke-width:2px
    classDef stateUser     fill:#ede9fe,stroke:#7c3aed,color:#1e293b,stroke-width:2px
    classDef stateShortcut fill:#f1f5f9,stroke:#64748b,color:#1e293b,stroke-width:1px,stroke-dasharray:5 5
    classDef stateEnd      fill:#cbd5e1,stroke:#334155,color:#1e293b,stroke-width:2px
```

</details>

## What you get

- What the evidence already supports, so you keep it.
- Blindspots mapped to where in the subject they arise.
- Current rules the evidence contradicts, each with a candidate change.
- Adversarial questions and the questions behind your questions.
- Candidate changes ranked by effect per unit of complexity.
- A verified bibliography with cited, verified and dropped counts.

It needs `uv` for the citation check and the richdocs skill for rendering.

## For maintainers

Maintenance rules are in [AGENTS.md](AGENTS.md) and decisions in [docs/adrs/](docs/adrs/README.md).
Contribution workflow is in [CONTRIBUTING.md](../../CONTRIBUTING.md).
