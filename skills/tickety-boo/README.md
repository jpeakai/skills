# tickety-boo

Handle tickets, work in progress and finished-work cleanup using the repository's own `TICKETING.md`.
The repository supplies the system, commands, naming rules and completion policy.
The skill identifies missing conventions rather than inventing them.

## Use it

```text
/tickety-boo create <issue description>
/tickety-boo wip
/tickety-boo cleanup
```

- `create` checks for duplicates before filing.
- `wip` gathers the current user's issues, PRs, branches and worktrees, then considers backlog work when none is active.
- A plan whose estimate exceeds the repository's pull request size rule proposes sub-issues; a branch that grows past it asks whether to split or continue.
- `wip` and `cleanup` always name each issue and PR by number and a short slug, such as `#12 retry-failed-uploads`.
- `cleanup` prepares a plan that shows every command, and asks once for explicit approval of those commands.
- Work happens one issue at a time in the current working directory unless the repository or the maintainer asks for worktrees.

## Repository-led workflow

```mermaid
flowchart LR
    R["User request"]:::input --> C["Read TICKETING.md"]:::rule
    C --> A["Apply documented workflow"]:::process
    A --> T["Create or match ticket"]:::output
    A --> W["Report current work"]:::output
    A --> P["Plan and confirm cleanup"]:::output
    A --> Z["Flag oversized work"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

Every route uses local conventions and the documented current-user identity.

<details>
<summary>Complete routing and stopping conditions</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    R["Read root or docs/TICKETING.md"]:::input --> E{"Present and sufficient?"}:::process
    E -->|no| S["Report missing conventions"]:::rule
    E -->|yes| I["Identify current user"]:::process
    I --> C{"Requested command"}:::process
    C -->|create| D["Deduplicate issue"]:::process
    D --> T["Match existing or create ticket"]:::output
    C -->|wip| W["Gather issues, PRs, branches and worktrees"]:::process
    W --> B["Report active work or ready backlog"]:::output
    C -->|plan or grow| Z["Compare with PR size rule"]:::process
    Z -->|over a limit| U["Ask: split into sub-issues or continue"]:::output
    C -->|cleanup| F["Compare finished work with remote default branch"]:::process
    F --> P["List exact cleanup commands"]:::process
    P --> A["Ask once to approve those commands"]:::rule
    A -->|approved| X["Run each approved command as shown"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#334155,stroke:#cbd5e1,color:#fff,stroke-width:2px
```

</details>

## Requirements and boundaries

- A root `TICKETING.md` or `docs/TICKETING.md` is required.
- Conflicting identity sources stop the workflow until resolved, except an agent session's git identity, which yields to the ticketing CLI login.
- A missing documented step is reported before dependent work proceeds.
- Work over the size rule is never split without asking; the user may continue in one pull request.
- Cleanup uses the remote default branch as evidence and never forces a worktree removal.
- Cleanup force deletes a branch only when the repository allows it, the pull request holds every commit and the user approved that exact command.

## Reference

- [Operating instructions](SKILL.md)
- [Ticketing convention checklist](resources/TICKETING-guidelines.md)
- [Agent session troubleshooting](resources/troubleshooting.md)
