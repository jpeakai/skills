# jpai-principles

Portable engineering principles, each packaged as a small `principle-*` skill.
A principle states one reusable lens, so it applies in any repository without that repository's decision history.
This plugin ships skills only, with no hook.

## Overview

```mermaid
flowchart LR
    P["jpai-principles"]:::plugin
    P --> C["principle-concise-<br/>and-precise"]:::principle
    P --> E["principle-escalators-<br/>not-stairs"]:::principle
    P --> I["principle-idioms-<br/>over-idiosyncrasies"]:::principle
    classDef plugin fill:#334155,stroke:#cbd5e1,color:#ffffff,stroke-width:2px
    classDef principle fill:#047857,stroke:#6ee7b7,color:#ffffff,stroke-width:2px
```

Each skill loads when its description matches the work, or on direct invocation.

<details>
<summary>The shape of every principle</summary>

```mermaid
flowchart LR
    G["Given<br/>the context"]:::part --> W["We prefer<br/>one choice over another"]:::part
    W --> B["Because<br/>the reasoning"]:::part
    B --> U["Unless<br/>the reopening condition"]:::part
    U --> A["Applied in<br/>any repository"]:::result
    classDef part fill:#1e40af,stroke:#93c5fd,color:#ffffff,stroke-width:2px
    classDef result fill:#047857,stroke:#6ee7b7,color:#ffffff,stroke-width:2px
```

A principle mirrors a decision record's lens but carries no project history, so it travels between repositories.
A repository's own decision records take precedence where they disagree.

</details>

## Included skills

| Skill | Purpose |
|---|---|
| [principle-concise-and-precise](skills/principle-concise-and-precise/README.md) | Balances conciseness against precision: the fewest words that keep the full meaning. |
| [principle-escalators-not-stairs](skills/principle-escalators-not-stairs/README.md) | Ensures every stated user requirement is treated as mandatory and implemented correctly before any graceful degradation path is considered. |
| [principle-idioms-over-idiosyncrasies](skills/principle-idioms-over-idiosyncrasies/README.md) | Prefer language idioms, then mature tooling, and bespoke tooling only as a last resort. |

## Use and maintenance

Follow the [installation guide](../../README.md#installing) for your agent.
See [plugin maintenance](../README.md#editing) for composition, manifests and generated skill copies.
